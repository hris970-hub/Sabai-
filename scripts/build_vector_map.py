#!/usr/bin/env python3
"""Build the vector base map (src/maps/thailand.svg) from Natural Earth data.

Source: Natural Earth 10m admin-0 countries (public domain,
https://www.naturalearthdata.com). Download the GeoJSON first:
  curl -L -o /tmp/countries10.geojson \
    https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson
Then: python3 scripts/build_vector_map.py /tmp/countries10.geojson

The coastline is projected (Mercator) with a transform fitted to the app's
existing destination pins (lat/lng in src/i18n.js vs public/maps/meta.json,
RMS ~3.4px in the 1170x2340 viewBox), clipped, and simplified. Tiny
destination islands missing from Natural Earth (Koh Tao, Koh Phi Phi,
Koh Lipe, Koh Samet) are supplemented from the app's region silhouettes.
For a new country: fit its own transform, swap the country lists below,
and register the result in src/maps/index.js.
"""
import json,math,re
REPO='/home/hatch/workspace/sabai-review/Sabai-'
W,H=1170,2340
# Mercator fit solved from destination lat/lng vs existing pins (RMS 3.4px)
AX,BX=121.3022,-11727.11
AY,BY=-121.3385,2756.10
def proj(lng,lat):
    m=math.degrees(math.log(math.tan(math.pi/4+math.radians(max(-85,min(85,lat)))/2)))
    return (AX*lng+BX, AY*m+BY)
def clip(poly):
    # Sutherland-Hodgman to rect with margin
    rect=[(-60,-60),(W+60,-60),(W+60,H+60),(-60,H+60)]
    out=poly
    for i in range(4):
        a,b=rect[i],rect[(i+1)%4]
        def inside(p): return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0] )>=0
        def inter(p,q):
            d1=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
            d2=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])
            t=d1/(d1-d2) if d1!=d2 else 0
            return (p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]))
        inp,out=out,[]
        if not inp: break
        prev=inp[-1]
        for cur in inp:
            if inside(cur):
                if not inside(prev): out.append(inter(prev,cur))
                out.append(cur)
            elif inside(prev): out.append(inter(prev,cur))
            prev=cur
    return out
def dp(pts,tol):
    if len(pts)<3: return pts
    keep=[False]*len(pts); keep[0]=keep[-1]=True
    stack=[(0,len(pts)-1)]
    while stack:
        i,j=stack.pop()
        if j<=i+1: continue
        ax,ay=pts[i]; bx,by=pts[j]; dx,dy=bx-ax,by-ay
        L=math.hypot(dx,dy) or 1e-9; dmax,k=0,-1
        for m in range(i+1,j):
            d=abs(dy*pts[m][0]-dx*pts[m][1]+bx*ay-by*ax)/L
            if d>dmax: dmax,k=d,m
        if dmax>tol:
            keep[k]=True; stack.append((i,k)); stack.append((k,j))
    return [p for p,k in zip(pts,keep) if k]
def path_of(polys,tol):
    parts=[]
    for poly in polys:
        for ring in poly:
            pts=[proj(c[0],c[1]) for c in ring]
            pts=clip(pts)
            if len(pts)<3: continue
            # closed ring: simplify two halves (endpoints coincide)
            mid=max(range(len(pts)),key=lambda i:(pts[i][0]-pts[0][0])**2+(pts[i][1]-pts[0][1])**2)
            pts=dp(pts[:mid+1],tol)+dp(pts[mid:]+[pts[0]],tol)[1:-1]
            if len(pts)<3: continue
            s='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
            parts.append(s)
    return ''.join(parts)
import sys
gj=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/countries10.geojson'))
by={}
for f in gj['features']:
    n=f['properties'].get('NAME')
    if n in ('Thailand','Myanmar','Laos','Cambodia','Vietnam','Malaysia'):
        g=f['geometry']
        by[n]=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
thai=path_of(by['Thailand'],0.55)
neigh=path_of(by['Myanmar']+by['Laos']+by['Cambodia']+by['Vietnam']+by['Malaysia'],1.1)
# Supplement tiny destination islands missing from Natural Earth, using the
# app's own region silhouettes scaled up to a visible minimum size.
regions=json.load(open(REPO+'/public/maps/regions.json'))
supp=[]
for iid in ('koh-tao','koh-phi-phi','koh-lipe','koh-samet'):
    d=regions[iid]
    nums=[float(v) for v in re.findall(r'-?\d+(?:\.\d+)?',d)]
    xs,ys=nums[0::2],nums[1::2]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
    dim=max(max(xs)-min(xs),max(ys)-min(ys))
    s=max(1.0,13.0/dim)
    supp.append(f'<path d="{d}" transform="translate({cx:.1f} {cy:.1f}) scale({s:.2f}) translate({-cx:.1f} {-cy:.1f})"/>')
supp=''.join(supp)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Map of Thailand">
<!-- Coastline/borders: Natural Earth 10m admin-0 countries (public domain, naturalearthdata.com).
     Projected (Mercator fit to existing app pins) and simplified by scripts/build_vector_map.py.
     Tiny destination islands supplemented from the app region silhouettes. -->
<defs>
<linearGradient id="sea" x1="0" y1="0" x2="0.35" y2="1">
<stop offset="0" stop-color="#bfe3d6"/><stop offset="0.45" stop-color="#9fd4c6"/><stop offset="1" stop-color="#7fc6b8"/>
</linearGradient>
<linearGradient id="land" x1="0" y1="0" x2="0.6" y2="1">
<stop offset="0" stop-color="#f4e0b2"/><stop offset="0.5" stop-color="#eed39e"/><stop offset="1" stop-color="#e8cb8d"/>
</linearGradient>
<radialGradient id="hill"><stop offset="0" stop-color="#8fae6b" stop-opacity="0.38"/><stop offset="1" stop-color="#8fae6b" stop-opacity="0"/></radialGradient>
<clipPath id="thai-clip"><use href="#thai-land"/></clipPath></defs>
<rect width="{W}" height="{H}" fill="url(#sea)"/>
<path d="{neigh}" fill="#e6eadd" stroke="#cdd6c2" stroke-width="1.6" stroke-linejoin="round"/>
<g fill="none" stroke="#6fb8ab" stroke-width="12" stroke-linejoin="round" opacity="0.45">
<path d="{thai}"/>{supp}
</g>
<g fill="url(#land)" stroke="#b98d4e" stroke-width="2.6" stroke-linejoin="round">
<path id="thai-land" d="{thai}"/>{supp}
</g>
<g clip-path="url(#thai-clip)"><ellipse cx="210" cy="330" rx="150" ry="190" fill="url(#hill)"/><ellipse cx="300" cy="430" rx="130" ry="170" fill="url(#hill)"/><ellipse cx="180" cy="560" rx="90" ry="190" fill="url(#hill)"/><ellipse cx="250" cy="760" rx="80" ry="170" fill="url(#hill)"/><ellipse cx="430" cy="520" rx="90" ry="200" fill="url(#hill)"/><ellipse cx="560" cy="760" rx="150" ry="90" fill="url(#hill)"/><ellipse cx="760" cy="900" rx="190" ry="80" fill="url(#hill)"/><ellipse cx="330" cy="1250" rx="55" ry="190" fill="url(#hill)"/><ellipse cx="300" cy="1500" rx="60" ry="170" fill="url(#hill)"/><ellipse cx="270" cy="1720" rx="70" ry="150" fill="url(#hill)"/><ellipse cx="430" cy="1850" rx="90" ry="110" fill="url(#hill)"/></g>
</svg>
'''
open(REPO+'/src/maps/thailand.svg','w').write(svg)
print('svg bytes',len(svg),'thai path',len(thai),'neigh path',len(neigh))
