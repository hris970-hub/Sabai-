# V5.8 sources and decisions (2026-12-29, preview)

Cross-check first: research report candidates were checked against the live
621 places (`live621.json`); only not-live, worthwhile, sourced places added.
72 added, 25 generic non-place entries removed, net 621 -> 668.

New places by region were researched in six slices (Bangkok/Ayutthaya/
Kanchanaburi/Hua Hin/Pattaya; Phuket/Krabi/Phi Phi/Lanta/Khao Lak/Lipe;
Samui/Phangan/Tao/Khao Sok; Chiang Mai/Pai/Chiang Rai/Chiang Khan;
Chang/Kood/Samet/Khao Yai/Sukhothai; Isan). Prices/hours only from real
sources; conflicts are written in the place text or the value is omitted
(no price line / no open-closed chip). Kosher marked only for Shipudei Babi
Koh Phangan (mehadrin, Rabbi Kantor, Lametayel + Kosherly listings; check
certificate on site). Basilicom, Jaffa Hummus, Baba Shuk, Time for Lime and
others are explicitly not kosher. Shilat Avenue Pattaya: synagogue on site,
kosher supervision NOT verified, no THB price source found, so no price line
and not marked kosher. Photos: Wikimedia Commons, credited in
src/photo-credits.json; kind=area means an area photo, not the venue itself.
Places dropped for lack of a decent credited photo are not added.

Renames/moves fixed in place (ids preserved): Pullman Khon Kaen ->
The Heritage Grand (1 Mar 2026); Tohsang -> Tohsang Heritage Khongjiam;
The Tarna Align -> The Tarna Resort; Err Bangkok -> Sukhumvit Soi 32;
Chopper Corner (wrong area/pin) -> Chopper Bar, New Sukhothai;
Zeavola was already OUTRIGGER in the live data. Catch Beach Club already
correctly in Bang Tao. El Greco Koh Chang already correctly in Kai Bae.
Legendha spa pin moved to the resort (on-site facility). Pai Circus
recategorised clubs -> bars (hostel bar). Let's Sea clarified as the hotel
restaurant, not kosher.

Generic entries removed: Fisherman's Village kitchens, Thong Sala kitchens,
Hua Hin beach bars, Ao Nang late bars, Sairee late rooms, Lonely Beach
nights, Koh Samet dive boats, Sai Kaew beach kitchens, Koh Kood dive trips,
Phi Phi dive shops (replaced by Blue View Divers), Lanta dive shops,
Khao Sok village kitchens, Koh Lipe dive shops (replaced by Adang Sea
Divers), Ao Nang dive shops, Samui dive boats, Chaloklum dive shops,
Hua Hin dive trips, Pattaya dive boats, Pak Chong night kitchens,
Udon Isan kitchens, Khon Kaen lake kitchens, Ubon riverside kitchens,
Mekong kitchens Chiang Khan, Buriram night kitchens, Mekong kitchens
Nakhon Phanom. Orphan photo files/credits may remain in the repo
(snapshot push cannot delete files); they are unreferenced by PLACES.

Daniela file (PinAndFly-hours-prices-research.xlsx, checked 2026-12-29
against main 2a5f96b, i.e. before V5.7): NOT applied blindly. Hotel
"hours" in that file are check-in/check-out, not reception, so they were
not applied as open/closed hours. Applied only non-hotel hours and prices
that differ from current V5.7 data and whose stated source page was
re-fetched and contained the value (36 places, META_V58 in place-meta.js).
Koh Nang Yuan hours corrected to daily 10:00-15:00 for day visitors per
the operator site nangyuan.com. Possibly-closed flags (Baan Watcharachai,
Red Snapper Lanta) were not confirmed enough to delete; recheck next audit.
Red Snapper Lanta was later removed from the app on 2026-12-31; see
`docs/locations-v510-sources.md`.

Superseding comparison file PinAndFly-research-compared-with-V5.7.xlsx
(621 places vs V5.7 bc1af94) was then used as the authority: 80 conflicting,
56 review, 72 can-add, 138 additional-details. Our applied values were
checked against it: applied hours are overwhelmingly "Can add hours";
conflicting-hours places were only changed where the research source is
official (Chabad Chiang Mai, Shnitzel Chala) or price-only. No V5.7 hours
were overwritten from the older V5.6-based file.
