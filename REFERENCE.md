# House Always Wins II: everything in the game (v3.5)

Generated from the game's own data. Money values are for voyage 1.

**To add something:** open `index.html` and search for `const DESIGN`. Each table below names the list to add to. The log book, the drafts and the shop read those lists, so a new entry appears in them by itself. A new wedge, upgrade, bottle or relic also needs an icon with the same id in the `ART` block just after it, and a wedge with a special effect needs its rule in `flat()` (what it pays) or `land()` (what it does).

## Contents
1. [Wedges](#1-wedges) 2. [Legendaries](#2-legendaries) 3. [Hazards](#3-hazards) 4. [Upgrades](#4-upgrades) 5. [Bells and duels](#5-bells-and-duels) 6. [Bottles](#6-bottles-random-events) 7. [Maelstrom](#7-maelstrom) 8. [Relics](#8-relics) 9. [Deeds](#9-deeds) 10. [Voyages](#10-voyages) 11. [How a landing is paid](#11-how-a-landing-is-paid) 12. [The Kraken’s Favour](#12-the-krakens-favour) 13. [Curses](#13-curses) 14. [Davy Jones’ trades](#14-davy-jones-trades) 15. [Harder voyages and gulpers](#15-harder-voyages-and-gulpers) 16. [Tasks](#16-tasks)

## 1. Wedges
List: `WEDGES`. Amounts are in coins. One coin starts at $0.12 and grows with upgrades. Setting a wedge on its twin raises its stars, up to three. Brass Coins cannot be drafted.

| Name | id | Rarity | ★ | ★★ | ★★★ |
|---|---|---|---|---|---|
| **Brass Coin** | `coin` | Starter | Pays 1 coin. | – | – |
| **Silver Fish** | `silver` | Common | Pays 4 coins. | Pays 10 coins. | Pays 24 coins. |
| **Black Pearl** | `pearl` | Common | Pays 2, and 1 more every time you land it. | Pays 5, and 2.5 more every time you land it. | Pays 12, and 6 more every time you land it. |
| **Blood Coral** | `coral` | Common | Grows by 1 every spin. Landing it harvests the lot. | Grows by 2.5 every spin. Landing it harvests the lot. | Grows by 6 every spin. Landing it harvests the lot. |
| **Jellyfish** | `jelly` | Common | Pays 3 for every jellyfish on the wheel. | Pays 7.5 for every jellyfish on the wheel. | Pays 18 for every jellyfish on the wheel. |
| **Captain’s Rum** | `rum` | Common | Pays 2. Your next landing pays ×3. | Pays 5. Your next landing pays ×4. | Pays 12. Your next landing pays ×5. |
| **Harpoon** | `hook` | Common | Pays 3. Drives one shark off for 6 spins. | Pays 7.5. Drives one shark off for 9 spins. | Pays 18. Drives one shark off for 12 spins. |
| **Hermit Crab** | `crab` | Common | Pays 2. Carries 15% of your haul to your purse, and your chain keeps going. | Pays 5. Carries 25% of your haul to your purse, and your chain keeps going. | Pays 12. Carries 35% of your haul to your purse, and your chain keeps going. |
| **Sea Urchin** | `urchin` | Common | Pays 7, but its spines cut one link from your chain. | Pays 17.5, but its spines cut one link from your chain. | Pays 42, but its spines cut one link from your chain. |
| **Starfish** | `starfish` | Common | Pays 2. Pays ×5 on every fifth spin. | Pays 5. Pays ×5 on every fifth spin. | Pays 12. Pays ×5 on every fifth spin. |
| **Old Turtle** | `turtle` | Common | Pays 2, and 2 more for every bell you have rung. | Pays 5, and 5 more for every bell you have rung. | Pays 12, and 12 more for every bell you have rung. |
| **Sea Sponge** | `sponge` | Common | Pays 3. Soaks up 30% of the next bite. | Pays 7.5. Soaks up 45% of the next bite. | Pays 18. Soaks up 60% of the next bite. |
| **Sea Anemone** | `anemone` | Common | Pays 4. Pays ×3 while your chain is 2 or shorter. | Pays 10. Pays ×3 while your chain is 2 or shorter. | Pays 24. Pays ×3 while your chain is 2 or shorter. |
| **Storm Gull** | `gull` | Common | Pays 1.5 for every common wedge on the wheel. | Pays 3.75 for every common wedge on the wheel. | Pays 9 for every common wedge on the wheel. |
| **Kelp Rope** | `kelp` | Common | Pays 1 for every link in your chain, up to 12 links. | Pays 2.5 for every link in your chain, up to 12 links. | Pays 6 for every link in your chain, up to 12 links. |
| **Pufferfish** | `puffer` | Common | Pays 4. Pays ×4 on the first landing after a bite. | Pays 10. Pays ×4 on the first landing after a bite. | Pays 24. Pays ×4 on the first landing after a bite. |
| **Mermaid’s Purse** | `mpurse` | Common | Pays 3. One landing in five it opens and pays ×8. | Pays 7.5. One landing in five it opens and pays ×8. | Pays 18. One landing in five it opens and pays ×8. |
| **Echo Shell** | `shell` | Uncommon | Pays what both neighbours pay. | Pays what both neighbours pay, ×1.5. | Pays what both neighbours pay, ×2. |
| **Gold Doubloon** | `gold` | Uncommon | Pays 9 coins. | Pays 22.5 coins. | Pays 54 coins. |
| **Storm Lantern** | `lantern` | Uncommon | Pays 3. Adds 2 extra links to your chain. | Pays 7.5. Adds 3 extra links to your chain. | Pays 18. Adds 4 extra links to your chain. |
| **Sunken Chest** | `chest` | Uncommon | Swells your haul by 25%. | Swells your haul by 40%. | Swells your haul by 55%. |
| **Lost Compass** | `compass` | Uncommon | Pays 1.5 for each different wedge on the wheel. | Pays 3.75 for each different wedge on the wheel. | Pays 9 for each different wedge on the wheel. |
| **Siren** | `siren` | Uncommon | Pays 3. Nothing can bite you for 2 spins. After her song, teeth ignore every song for 14 spins. | Pays 7.5. Nothing can bite you for 3 spins. After her song, teeth ignore every song for 14 spins. | Pays 18. Nothing can bite you for 4 spins. After her song, teeth ignore every song for 14 spins. |
| **Drowned Mirror** | `mirror` | Uncommon | Copies the wedge opposite, ×1.5. | Copies the wedge opposite, ×2. | Copies the wedge opposite, ×2.5. |
| **Diving Bell** | `bell` | Uncommon | Pays 3. Fills 20% of the Maelstrom. | Pays 7.5. Fills 30% of the Maelstrom. | Pays 18. Fills 40% of the Maelstrom. |
| **Powder Keg** | `keg` | Uncommon | Pays 20, then blows your chain to nothing. | Pays 50, then blows your chain to nothing. | Pays 120, then blows your chain to nothing. |
| **Electric Eel** | `eel` | Uncommon | Pays 4. Shocks both neighbours into paying 50% of their worth too. | Pays 10. Shocks both neighbours into paying 75% of their worth too. | Pays 24. Shocks both neighbours into paying 100% of their worth too. |
| **Bone Dice** | `dice` | Uncommon | Pays anything from 1 to 15. The house does not say what is fair. | Pays anything from 2.5 to 37.5. The house does not say what is fair. | Pays anything from 6 to 90. The house does not say what is fair. |
| **Sandglass** | `sand` | Uncommon | Pays 4. The next bottle drifts by 4 spins sooner. | Pays 10. The next bottle drifts by 6 spins sooner. | Pays 24. The next bottle drifts by 8 spins sooner. |
| **Ship’s Cannon** | `cannon` | Uncommon | Pays 5. Drives one kraken off for 4 spins. | Pays 12.5. Drives one kraken off for 6 spins. | Pays 30. Drives one kraken off for 8 spins. |
| **Torn Map** | `map` | Uncommon | Pays 3. Every third landing digs up 45 instead. | Pays 7.5. Every third landing digs up 112.5 instead. | Pays 18. Every third landing digs up 270 instead. |
| **Seahorse** | `seahorse` | Uncommon | Pays 5. Your next 2 spins take 40% less time. | Pays 12.5. Your next 3 spins take 40% less time. | Pays 30. Your next 4 spins take 40% less time. |
| **Swordfish** | `sword` | Uncommon | Pays 3, and 4 more for every shark on the wheel. | Pays 7.5, and 10 more for every shark on the wheel. | Pays 18, and 24 more for every shark on the wheel. |
| **War Drum** | `drum` | Uncommon | Pays 3, then 14 on every second landing. | Pays 7.5, then 35 on every second landing. | Pays 18, then 84 on every second landing. |
| **Manta Ray** | `manta` | Uncommon | Pays as much as its better neighbour, ×1.5. | Pays as much as its better neighbour, ×2. | Pays as much as its better neighbour, ×2.5. |
| **Lighthouse** | `light` | Uncommon | Pays 4, and 1 more per 5 glows landed, up to 100 glows. | Pays 10, and 2.5 more per 5 glows landed, up to 100 glows. | Pays 24, and 6 more per 5 glows landed, up to 100 glows. |
| **Little Octopus** | `octo` | Uncommon | Pays 2.5 for every uncommon wedge on the wheel. | Pays 6.25 for every uncommon wedge on the wheel. | Pays 15 for every uncommon wedge on the wheel. |
| **Figurehead** | `figure` | Rare | Pays 2. Both neighbours always pay ×2. | Pays 5. Both neighbours always pay ×3. | Pays 12. Both neighbours always pay ×4. |
| **Drowned Crown** | `crown` | Rare | Pays 6. ×5 if your chain is 6 or longer. | Pays 15. ×5 if your chain is 6 or longer. | Pays 36. ×5 if your chain is 6 or longer. |
| **Moonstone** | `moon` | Rare | Multiplies your whole haul by 2. | Multiplies your whole haul by 2.5. | Multiplies your whole haul by 3. |
| **Golden Nautilus** | `nautilus` | Rare | Pays as much as the best other wedge on the wheel. | Pays as much as the best other wedge on the wheel, ×1.5. | Pays as much as the best other wedge on the wheel, ×2. |
| **Lantern Jaw** | `angler` | Rare | Pays 4. It carries its own light, so it always glows. | Pays 10. It carries its own light, so it always glows. | Pays 24. It carries its own light, so it always glows. |
| **White Whale** | `whale` | Rare | Pays 6, plus 2% of your purse, up to 25 coins. | Pays 15, plus 2% of your purse, up to 62.5 coins. | Pays 36, plus 2% of your purse, up to 150 coins. |
| **King of Coins** | `king` | Rare | Pays 3 for every Brass Coin and Gold Doubloon on the wheel. | Pays 7.5 for every Brass Coin and Gold Doubloon on the wheel. | Pays 18 for every Brass Coin and Gold Doubloon on the wheel. |
| **Brass Astrolabe** | `astro` | Rare | Pays 4 for each rarity on the wheel. Doubled if you have all four. | Pays 10 for each rarity on the wheel. Doubled if you have all four. | Pays 24 for each rarity on the wheel. Doubled if you have all four. |
| **Mermaid’s Comb** | `comb` | Rare | Pays 6. Every 5 landings earn a free cast of the net. | Pays 15. Every 4 landings earn a free cast of the net. | Pays 36. Every 3 landings earn a free cast of the net. |
| **Jolly Roger** | `roger` | Rare | Pays 6 for every rare wedge on the wheel. | Pays 15 for every rare wedge on the wheel. | Pays 36 for every rare wedge on the wheel. |

## 2. Legendaries
List: `WEDGES`, with `r:4`. They can appear in any cast of the net from bell 2. The free cast after bells 4 and 6 always holds one.

| Name | id | Rarity | ★ | ★★ | ★★★ |
|---|---|---|---|---|---|
| **Poseidon’s Trident** | `trident` | Legendary | Pays 8 for every shark and kraken on the wheel, then scares them off for 3 spins, unless they are wise to it. | Pays 20 for every shark and kraken on the wheel, then scares them off for 4 spins, unless they are wise to it. | Pays 48 for every shark and kraken on the wheel, then scares them off for 5 spins, unless they are wise to it. |
| **Ghost Galleon** | `galleon` | Legendary | Pays 50% of every other wedge on the wheel, added together. | Pays 75% of every other wedge on the wheel, added together. | Pays 100% of every other wedge on the wheel, added together. |
| **The Captain’s Heart** | `heart` | Legendary | Pays 10. Doubles your chain, up to 10 extra links. | Pays 25. Doubles your chain, up to 15 extra links. | Pays 60. Doubles your chain, up to 20 extra links. |
| **The Black Sun** | `sun` | Legendary | Pays 10. The whole wheel glows for your next 2 spins. | Pays 25. The whole wheel glows for your next 3 spins. | Pays 60. The whole wheel glows for your next 4 spins. |
| **The Kraken’s Egg** | `egg` | Legendary | Pays 8, plus 1 for every bite you have taken this voyage, up to 60 bites. | Pays 20, plus 2.5 for every bite you have taken this voyage, up to 60 bites. | Pays 48, plus 6 for every bite you have taken this voyage, up to 60 bites. |
| **The Ninth Wave** | `wave9` | Legendary | Pays 9. Pays ×9 if your chain is 9 or longer. | Pays 22.5. Pays ×9 if your chain is 9 or longer. | Pays 54. Pays ×9 if your chain is 9 or longer. |
| **The World Serpent** | `serpent` | Legendary | Pays 5 for every wedge with more than one star, and 10 more by itself. | Pays 12.5 for every wedge with more than one star, and 10 more by itself. | Pays 30 for every wedge with more than one star, and 10 more by itself. |
| **The Hydra** | `hydra` | Legendary | Pays 8, and 4 more every time you land it. It grows a new head. | Pays 20, and 10 more every time you land it. It grows a new head. | Pays 48, and 24 more every time you land it. It grows a new head. |
| **Davy Jones’ Key** | `jones` | Legendary | Pays 10. Locks 40% of your haul in your purse, and your chain keeps going. | Pays 25. Locks 55% of your haul in your purse, and your chain keeps going. | Pays 60. Locks 70% of your haul in your purse, and your chain keeps going. |
| **The Blood Moon** | `blood` | Legendary | Pays 9. All winnings are doubled for your next 2 spins. | Pays 22.5. All winnings are doubled for your next 3 spins. | Pays 54. All winnings are doubled for your next 4 spins. |

### Odds per card
| When | Common | Uncommon | Rare | Legendary |
|---|---|---|---|---|
| Bells 0 to 1 | 61.7% | 35.3% | 3.0% | 0.0% |
| Bell 2, no net | 61.4% | 35.2% | 3.0% | 0.4% |
| Bell 3, Stronger Net 3 | 43.0% | 49.3% | 6.7% | 0.9% |
| Bell 5, Stronger Net 5 | 36.1% | 54.4% | 8.3% | 1.1% |

Every cast without a legendary raises the chance of the next one a little. A cast costs $9 at first and 62% more each time.

## 3. Hazards
| Name | id | What it does |
|---|---|---|
| **Shark** | `shark` | Bites a chunk out of your haul and halves your chain. |
| **Kraken** | `kraken` | Drags your whole haul and chain to the bottom. |
| **Gulper** | `gulper` | Swallows one of your wedges whole and leaves a Brass Coin behind. If you have four good wedges or fewer, it bites your haul like a shark. |

A shark takes 50% of the haul before upgrades and the kraken takes 100%. A new shark joins the wheel after bells 3 and 5, and one more is there from the start on voyage 2 and deeper.

Sirens and the Trident scare every hazard away for a few spins. After that, no song or trident works again for 14 spins.

## 4. Upgrades
List: `UPGRADES`. "Opens" is how many bells you must have rung. Each level costs the growth number times the last.

| Name | id | Opens | Levels | First price | Last price | Growth | Level 1 | Max level |
|---|---|---|---|---|---|---|---|---|
| **Dead Man’s Wages** | `wages` | Start | 15 | $3 | $340 | ×1.42 | +100% base pay | +1500% base pay |
| **Paid by the Peg** | `peg` | Start | 8 | $6 | $170 | ×1.6 | each peg pays 4% of a coin | each peg pays 32% of a coin |
| **Whale Grease** | `grease` | Start | 7 | $13 | $360 | ×1.75 | 8% faster spins | 44% faster spins |
| **Heavier Anchor** | `chainup` | Start | 5 | $19 | $300 | ×2 | 24% less anchor slip | 75% less anchor slip |
| **Brass Polish** | `polish` | Start | 5 | $8 | $70 | ×1.7 | Brass Coins pay +50% | Brass Coins pay +250% |
| **Chain of Fools** | `fools` | Bell 1 | 8 | $84 | $2,800 | ×1.65 | +20% per chain link | +55% per chain link |
| **Brine-Soaked Ledger** | `brine` | Bell 1 | 12 | $130 | $16K | ×1.55 | +30% winnings | +360% winnings |
| **Fresh Start** | `fresh` | Bell 1 | 5 | $120 | $960 | ×1.7 | first landing after banking pays ×1.5 | first landing after banking pays ×3.5 |
| **Current Charts** | `drift` | Bell 1 | 5 | $150 | $1,200 | ×1.7 | a bottle every 28 spins | a bottle every 20 spins |
| **Hidden Pocket** | `pouch` | Bell 1 | 6 | $180 | $2,200 | ×1.65 | 3% of every win goes straight to your purse | 18% of every win goes straight to your purse |
| **Shark Cage** | `cage` | Bell 1 | 5 | $160 | $1,700 | ×1.8 | sharks bite 43% | sharks bite 15% |
| **Stronger Net** | `net` | Bell 2 | 5 | $740 | $9,600 | ×1.9 | casting costs 8% less, finds rarer | casting costs 40% less, finds rarer |
| **Shoal Caller** | `shoal` | Bell 2 | 6 | $800 | $9,800 | ×1.65 | common wedges pay +20% | common wedges pay +120% |
| **Patched Net** | `stitch` | Bell 2 | 5 | $920 | $9,700 | ×1.8 | 5% more wedges come up with an extra star | 25% more wedges come up with an extra star |
| **The Fog Horn** | `horn` | Bell 2 | 6 | $1,000 | $14K | ×1.7 | every 5th link pays ×1.5 | every 5th link pays ×4 |
| **Salvage Rights** | `salvage` | Bell 1 | 5 | $190 | $1,600 | ×1.7 | after a bite, next landing pays ×2 | after a bite, next landing pays ×6 |
| **The Barometer** | `baro` | Bell 2 | 1 | $880 | – | – | Maelstroms unlocked | – |
| **The Task Board** | `tasks` | Bell 3 | 1 | $6,300 | – | – | three tasks at a time, paid in pearls | – |
| **Hungry Glow** | `glow` | Bell 2 | 6 | $1,100 | $17K | ×1.75 | glowing wedge pays ×4 | glowing wedge pays ×9 |
| **Second Hand** | `hand2` | Bell 3 | 1 | $7,400 | – | – | a second pointer pays 60% | – |
| **Ghost Crew** | `crew` | Bell 3 | 1 | $8,800 | – | – | they spin and bank for you [A] | – |
| **Kraken’s Cut** | `bribe` | Bell 3 | 5 | $7,600 | $79K | ×1.8 | the kraken leaves you 12% | the kraken leaves you 60% |
| **High Water** | `tide` | Bell 3 | 10 | $8,400 | $580K | ×1.6 | ×1.4 winnings | ×5.0 winnings |
| **Storm Bellows** | `bellows` | Bell 3 | 6 | $7,100 | $87K | ×1.65 | strikes in a Maelstrom pay +20% | strikes in a Maelstrom pay +120% |
| **Star Charts** | `stars` | Bell 3 | 6 | $8,000 | $98K | ×1.65 | +2% winnings for every extra star on the wheel | +12% winnings for every extra star on the wheel |
| **Lloyd’s Policy** | `policy` | Bell 3 | 5 | $6,700 | $56K | ×1.7 | 10% of what a bite takes goes to your purse | 50% of what a bite takes goes to your purse |
| **Dead Reckoning** | `reckon` | Bell 3 | 6 | $6,300 | $89K | ×1.7 | +8% pay when you drop the anchor | +48% pay when you drop the anchor |
| **The Inner Compass** | `ring` | Bell 4 | 1 | $80K | – | – | a multiplier ring turns inside | – |
| **Eye of the Storm** | `eye` | Bell 4 | 6 | $63K | $890K | ×1.7 | Maelstroms last 7.8s | Maelstroms last 11.8s |
| **Falling Glass** | `glass` | Bell 4 | 5 | $71K | $600K | ×1.7 | Maelstrom every 22 good spins | Maelstrom every 14 good spins |
| **Pressure Hull** | `hull` | Bell 4 | 5 | $84K | $880K | ×1.8 | banking keeps 10% of your chain | banking keeps 50% of your chain |
| **Captain’s Tithe** | `tithe` | Bell 4 | 5 | $67K | $560K | ×1.7 | banking a chain of 8 or more pays +6% | banking a chain of 8 or more pays +30% |
| **Chain Locker** | `locker` | Bell 4 | 5 | $76K | $630K | ×1.7 | the chain pays up to 28 links | the chain pays up to 40 links |
| **Deep Interest** | `interest` | Bell 4 | 5 | $88K | $830K | ×1.75 | banking adds 1% of your purse, up to the haul itself | banking adds 5% of your purse, up to the haul itself |
| **Two-Faced Coin** | `twin` | Bell 5 | 8 | $420K | $11M | ×1.6 | 5% to pay double | 40% to pay double |
| **Abyssal Bullion** | `abyss` | Bell 5 | 10 | $380K | $20M | ×1.55 | ×1.5 base pay | ×6.0 base pay |
| **Twin Lure** | `glow2` | Bell 5 | 4 | $550K | $2.7M | ×1.7 | a second wedge glows, paying ×3 | a second wedge glows, paying ×6 |
| **Silk Bearings** | `silk` | Bell 5 | 5 | $420K | $3.5M | ×1.7 | 6% faster still | 27% faster still |
| **Drowned Man’s Luck** | `luck` | Bell 5 | 5 | $460K | $3.9M | ×1.7 | 7% of bites miss | 35% of bites miss |
| **Golden Barnacles** | `barnacle` | Bell 5 | 6 | $400K | $4.9M | ×1.65 | rare wedges pay +25% | rare wedges pay +150% |
| **Myth Bait** | `myth` | Bell 5 | 5 | $500K | $4.2M | ×1.7 | legends come up +40% more often | legends come up +200% more often |
| **Daredevil’s Bonus** | `dare` | Bell 5 | 6 | $440K | $5.4M | ×1.65 | +6% winnings for each shark and kraken on the wheel | +36% winnings for each shark and kraken on the wheel |
| **Sunken Throne** | `throne` | Bell 6 | 6 | $2.3M | $28M | ×1.65 | legendary wedges pay +30% | legendary wedges pay +180% |
| **Tidal Engine** | `tenth` | Bell 6 | 5 | $2.1M | $18M | ×1.7 | every 10th spin pays ×2 | every 10th spin pays ×6 |
| **Third Hand** | `hand3` | Bell 6 | 1 | $3.2M | – | – | a third pointer pays 60% | – |
| **Compass Rose** | `rose` | Bell 6 | 6 | $1.7M | $21M | ×1.65 | inner ring +30% stronger | inner ring +180% stronger |
| **Trench Gold** | `trench` | Bell 6 | 8 | $1.5M | $39M | ×1.6 | ×1.6 winnings | ×5.8 winnings |
| **The Choir Below** | `choir` | Bell 6 | 5 | $1.9M | $14M | ×1.65 | +8% winnings for every bell rung | +40% winnings for every bell rung |

## 5. Bells and duels
Lists: `DUELS`, `CURSES`, `TOLL`. Land enough marks before the spins run out. If you lose, half the toll comes back and the next try has one more gold wedge. **Every bell you ring adds 5% to all winnings.** The trick is shown in the middle of the screen before the duel, then stays at the top. The wheel turns for at least 0.3 seconds before the anchor can drop.

| Bell | Duel | Toll | Marks to land | Spins | Gold wedges | Trick | Reward |
|---|---|---|---|---|---|---|---|
| 1 | **Calm Waters** | $45 | 3 | 5 | 5 | No tricks. He is only watching. | Free cast |
| 2 | **Ink Cloud** | $520 | 3 | 5 | 5 | He clouds the wheel while it turns. | Free cast |
| 3 | **Undertow** | $6,200 | 3 | 5 | 4 | The wheel turns back on itself. | Free cast, and a new shark |
| 4 | **Drifting Marks** | $80K | 4 | 6 | 4 | The marks crawl while you aim. | Free cast with a legendary |
| 5 | **Gale** | $1M | 4 | 6 | 4 | A faster wheel and a loose anchor. | Free cast, and a new shark |
| 6 | **Black Spot** | $6.5M | 4 | 6 | 4 | Land on a black spot and lose a mark. | Free cast with a legendary |
| 7 | **The Captain’s Own** | $48M | 6 | 9 | 4 | Every trick he has, one after another. | The surface, and a relic |

## 6. Bottles (random events)
List: `BOTTLES`. One floats past every 30 spins. Ten offer two choices, the other two offer none. "Spins of pay" means that many average landings at your current strength.

| Name | id | First choice | Second choice |
|---|---|---|---|
| **A Love Letter, Never Sent** | `letter` | **Read it:** Winnings doubled. For 15 spins. | **Sell it:** 20 spins of pay. At once. |
| **A Diver’s Helmet** | `helmet` | **Knock back:** Even odds: 50 spins of pay. Or lose a fifth of your purse. At once. | **Let him sleep:** Nothing can bite you. For 6 spins. |
| **The Captain’s Flask** | `flask` | **Drink:** Spins 35% faster. For 25 spins. | **Pour it out:** Winnings +40%. For 25 spins. |
| **A Chart With No Land** | `chart` | **Follow it:** One free cast of the net. At once. | **Burn it:** Two free upgrades. At once. |
| **A Tooth The Size Of A Hand** | `tooth` | **Wear it:** Sharks only nibble. For 25 spins. | **Throw it back:** 18 spins of pay. At once. |
| **A Bottle of Rust** | `rust` | **Wipe your hands:** Nothing. You found the bad one. The wheel turns 60% slower. For 10 seconds. | None |
| **A Child’s Music Box** | `musicbox` | **Wind it:** Glowing wedges pay double. For 25 spins. | **Smash it:** 22 spins of pay. At once. |
| **The Ship’s Cat** | `cat` | **Feed her:** Winnings +15%. Costs a tenth of your purse. All voyage. | **Shoo:** 12 spins of pay. At once. |
| **A Blank Contract** | `contract` | **Honour it:** Winnings +35%. Prices +20%. All voyage. | **Tear it up:** 20 spins of pay. At once. |
| **A Rusted Key** | `key` | **Turn it:** A random wedge gains a star. At once. | **Pocket it:** Upgrades 25% cheaper. For 30 spins. |
| **A Hand Mirror** | `mirror` | **Look closer:** Your worst coin copies your best wedge. At once. | **Cover it:** Nothing can bite you. For 6 spins. |
| **The Drowned King’s Gold** | `idol` | **Take it all:** 80 spins of pay, and a Brass Coin turns into a two-star Gold Doubloon. At once. | None |

## 7. Maelstrom
Opens with The Barometer. Rules: `strike()`, `stormNeed()`, `stormLen()`.

- Starts after 24 good spins. Falling Glass lowers that to 14.
- Lasts 7 seconds. Eye of the Storm raises that to 11.8.
- Each lit wedge can be struck once and pays double.
- Strike every wedge for a clean sweep: half of what the storm paid, again.
- Striking an empty or toothed wedge locks you out for 1.5 seconds. The storm carries on.
- The wheel's speed keeps changing during the storm, up to 10% slower or faster.
- The Ghost Crew never strikes. This one is yours.

## 8. Relics
List: `RELICS`. Pick one of three each time you finish a voyage. They are permanent.

| Name | id | Effect |
|---|---|---|
| **Waterlogged Ledger** | `ledger` | All winnings +30%. |
| **Shark’s Tooth** | `tooth` | Sharks bite half as hard. |
| **Jar of Ink** | `ink` | The kraken leaves 25% more behind. |
| **Splinter of Keel** | `keel` | The anchor slips 35% less. |
| **Lamp Oil** | `oil` | Glowing wedges pay 40% more. |
| **Company Scrip** | `scrip` | All prices 12% lower. |
| **Cracked Spyglass** | `spyglass` | Casting the net costs 30% less. |
| **Hangman’s Knot** | `knot` | Every chain starts with 2 links. |
| **Bosun’s Whistle** | `whistle` | Spins are 12% faster. |
| **Storm in a Bottle** | `bottle` | Maelstroms come 25% sooner. |
| **Two Doubloons** | `doubloon` | Begin every voyage with two Gold Doubloons. |
| **The Ferryman’s Coin** | `coin2` | +8% chance to pay double. |

## 9. Deeds
List: `ACH`. There are 29, and each adds 4% to all winnings.

| Name | id | How |
|---|---|---|
| **Sea Legs** | `first` | Spin the wheel once. |
| **Deckhand** | `hundred` | Spin 100 times. |
| **Able Seaman** | `four` | Spin 400 times. |
| **Old Salt** | `nine` | Spin 900 times. |
| **Unbroken** | `chain8` | Build a chain of 8. |
| **Nerves of Kelp** | `chain15` | Build a chain of 15. |
| **The Long Chain** | `chain25` | Build a chain of 25. |
| **Chum** | `bitten` | Lose part of a haul to the wheel. |
| **Regular Feeding** | `bitten20` | Lose 20 hauls to the wheel. |
| **Safe Harbour** | `bank50` | Bank 50 hauls. |
| **Small Fortune** | `k1` | Win $1,000 in one voyage. |
| **Shipping Magnate** | `k100` | Win $100,000 in one voyage. |
| **Titanic Wealth** | `m10` | Win $10,000,000 in one voyage. |
| **White Whale** | `whale` | Bank $1,000,000 in a single haul. |
| **Moth** | `glow25` | Land 25 glowing wedges. |
| **Dead Stop** | `anchor100` | Drop the anchor 100 times. |
| **Storm Chaser** | `storm1` | Ride out a Maelstrom. |
| **Stormborn** | `storm12` | Ride out 12 Maelstroms. |
| **Clean Sweep** | `sweep` | Strike every wedge in one Maelstrom. |
| **Shipwright** | `merge` | Raise a wedge to level 3. |
| **Myth Made Wood** | `legend` | Set a legendary wedge in your wheel. |
| **No Small Change** | `nocoin` | Leave no Brass Coins on the wheel. |
| **Pen Pal** | `bottle5` | Open 5 bottles. |
| **Halfway Up** | `bell4` | Ring four bells in one voyage. |
| **Second Voyage** | `deeper` | Go down again. |
| **Long Haul** | `fifth` | Bank a chain of 12 or more. |
| **Perfect Reckoning** | `deadstop` | Land 10 gold marks in duels. |
| **Odd Jobs** | `tasks10` | Finish 10 tasks in one voyage. |
| **The Seventh Bell** | `bell7` | Ring all seven bells. |

## 10. Voyages
List: `VOYAGES` for names, `THEMES` for looks. Each voyage multiplies winnings by 6 and prices by 7.

| Voyage | Name | Look |
|---|---|---|
| 1 | **The Drowned Floor** | Teal water, gold trim |
| 2 | **The Midnight Zone** | Violet water, glowing tube worms |
| 3 | **The Abyssal Plain** | Bone-coloured water, whale ribs |
| 4 | **The Hadal Gate** | Ember light, vents and lava cracks |
| 5 | **The Blind Trench** | Pale dark, blinking eyes |
| 6 and deeper | **The Maw** | Crimson water, teeth around the room |

## 11. How a landing is paid
`wedge coins × coin value × chain × inner ring × rum × glow × Two-Faced Coin`

| Part | Starts at | Best from upgrades |
|---|---|---|
| Chain | +15% per link, up to 25 links | +55% per link |
| Inner ring | ×1, ×1.5, ×2 or ×3 (opens at bell 4) | ×2.4, ×3.8, ×6.6 |
| Rum | ×3 to ×5, next landing only | – |
| Glowing wedge | ×3 | ×9 |
| Second glowing wedge | ×3 (opens at bell 5) | ×6 |
| Two-Faced Coin | 5% chance to pay ×2 | 40% chance |
| Second and third pointer | 60% of their wedge each, added on | – |

Coin value is $0.12 times Dead Man's Wages, Abyssal Bullion, Brine-Soaked Ledger, High Water, Trench Gold, the bells you have rung, deeds, relics and the Kraken’s gifts.

## 12. The Kraken’s Favour
List: `ARMS`. Permanent gifts, kept across every voyage and bought with pearls, one arm at a time from the root. Bells give 1, 1, 2, 2, 3, 3, 5 pearls in order. Deeds, long chains and clean sweeps give more. Wiping the save wipes these too.

| Arm | Gift | id | Pearls | Effect |
|---|---|---|---|---|
| **The Greedy Arm** | Loose Change | `greed1` | 5 | All winnings +15%. |
|  | Heavy Pockets | `greed2` | 9 | All winnings +20%. |
|  | Her Private Hoard | `greed3` | 18 | All winnings +35%. |
| **The Steady Arm** | Dry Hands | `grip1` | 3 | The anchor slips 10% less. |
|  | Barnacled Rope | `grip2` | 6 | The anchor slips 15% less. |
|  | Dead Stop | `grip3` | 11 | The anchor slips 20% less. |
| **The Gentle Arm** | A Light Touch | `mercy1` | 3 | Every chain starts with 1 link. |
|  | She Knows You Now | `mercy2` | 6 | Nothing can bite you for 8 spins after every bell. |
|  | Fed and Sleepy | `mercy3` | 11 | The kraken leaves 10% more of your haul. |
| **The Biting Arm** | Shark Repellent | `teeth1` | 3 | Sharks bite 2% less. |
|  | Old Scars | `teeth2` | 6 | Sharks bite 5% less. |
|  | Shark Supper | `teeth3` | 11 | Every fifth bite misses you. |
| **The Restless Arm** | Quick Current | `tide1` | 3 | Spins are 5% faster. |
|  | Riptide | `tide2` | 6 | Spins are 7% faster. |
|  | Head Start | `tide3` | 11 | Every voyage starts with 5 free upgrades. |
| **The Searching Arm** | Good Knots | `nets1` | 3 | Casting the net costs 5% less. |
|  | First Cast Free | `nets2` | 6 | Every voyage starts with two free casts of the net. |
|  | A Wider Net | `nets3` | 11 | The net brings up four wedges to choose from, not three. |
| **The Stormy Arm** | Low Pressure | `storm1` | 3 | Maelstroms come 10% sooner. |
|  | Eye Wide Open | `storm2` | 6 | Maelstroms last 2 seconds longer. |
|  | Thunderstruck | `storm3` | 11 | Wedges you strike in a Maelstrom pay ×2.5, not ×2. |
| **The Ringing Arm** | Cheap Rope | `bells1` | 4 | Every bell costs 10% less. |
|  | One More Spin | `bells2` | 7 | One extra spin in every duel. |
|  | Her Mark | `bells3` | 20 | One extra gold mark on the wheel in every duel. |

## 13. Curses
List: `HEXES`. The gauge opens after the first Maelstrom and fills in 20 spins. The player then turns over one of three face-down curses. A curse ends by itself, and pays 12 spins of pay when it does. No curse can appear while another is active. A turned card can be thrown back for pearls to draw again: 1 pearl the first time, then 1 more each time for the rest of the voyage (`hexCost`).

| Name | id | Effect | Spins |
|---|---|---|---|
| **Barnacled Axle** | `rime` | Spins take 35% longer | 8 |
| **Leaden Purse** | `lead` | Winnings −25% | 10 |
| **Salt Thirst** | `salt` | Everything costs 30% more | 10 |
| **Blood in the Water** | `chum` | Sharks bite 50% harder | 9 |
| **Eel Slime** | `slick` | The anchor slips 70% more | 9 |
| **Black Water** | `black` | No wedge glows | 10 |
| **Rusted Links** | `links` | Your chain pays no more after 4 links | 9 |
| **Leaking Hold** | `leak` | 5% of your haul drips away on every spin | 9 |
| **Deaf Teeth** | `deaf` | Nothing can scare the teeth away | 10 |
| **Jammed Winch** | `jam` | The anchor will not drop | 6 |
| **The Ferryman’s Cut** | `toll` | Banking costs you 15% of the haul | 10 |
| **The Dead Calm** | `calm` | Spins no longer feed the Maelstrom | 12 |

## 14. Davy Jones’ trades
List: `TRADES`. After bells 1 to 6 he offers two. Take one or neither. It ends when the next bell is rung.

| Name | id | You get | He takes |
|---|---|---|---|
| **The Chained Wedge** | `chains` | Winnings +50% | One of your wedges is chained shut |
| **Blood Money** | `blood` | Winnings +80% | Sharks bite 60% harder |
| **Cheap Goods** | `goods` | Everything costs 30% less | Winnings −15% |
| **Dead Man’s Wind** | `wind` | Spins 30% faster | The anchor slips 50% more |
| **A Steady Hand** | `hand` | The anchor slips 50% less | Spins take 25% longer |
| **The Long Light** | `lamp` | Glowing wedges pay double | Winnings −20% |
| **Leashed Sharks** | `leash` | Sharks bite 70% less | Everything costs 25% more |
| **Four Good Links** | `links` | Every chain starts with 4 links | Banking costs you 12% of the haul |
| **Borrowed Weather** | `squall` | Maelstroms come 40% sooner | The anchor slips 40% more |
| **Two Faces** | `faces` | +20% chance to pay double | Glowing wedges pay only half |
| **A Dead Man’s Net** | `nets` | Casting the net costs 50% less | Winnings −12% |
| **Cash in Hand** | `cash` | 60 spins of pay, right now | Winnings −20% |

## 15. Harder voyages and gulpers
From voyage 2. Rules: `hard()`, `TURN`, `GULP`, `LOSTREADY`, `LOSTGONE`, `LOSTMAX`.

- Tolls cost 1.5 times as much, on top of the voyage's own prices.
- Every 20 spins all sharks turn into gulpers for up to 8 spins, or until one has eaten.
- Landing on a gulper costs one random wedge and leaves a Brass Coin in its place. The haul is safe.
- The Kraken holds up to 3 lost wedges. With three held, or with 4 good wedges or fewer on the wheel, a gulper bites like a shark.
- A lost wedge can be bought back after 30 spins and is gone after 100. Price in pearls: common 1, uncommon 2, rare 3, legendary 5, and 1 more per extra star.
- Every bell pays 1 more pearl.

| Bell | Marks to land | Spins | Gold wedges |
|---|---|---|---|
| 1 | 4 | 5 | 4 |
| 2 | 4 | 5 | 4 |
| 3 | 4 | 5 | 3 |
| 4 | 5 | 6 | 3 |
| 5 | 5 | 6 | 3 |
| 6 | 5 | 6 | 3 |
| 7 | 7 | 9 | 3 |

## 16. Tasks
List: `JOBS`. Opens with The Task Board, sold after bell 3. Three tasks hang at a time and a finished one is replaced at once. They pay pearls. The big ones only appear after three finished tasks.

| id | Task | Amounts | Pearls |
|---|---|---|---|
| `glow` | Land N glowing wedges | 6, 8, 11 | 1, 1, 2 |
| `spins` | Spin the wheel N times | 50, 70, 95 | 1, 1, 2 |
| `six` | Bank N chains of 6 or more | 3, 5, 7 | 1, 1, 2 |
| `anchor` | Drop the anchor N times | 30, 45, 60 | 1, 1, 2 |
| `bottles` | Open N bottles | 2, 2, 3 | 1, 1, 2 |
| `casts` | Cast the net N times | 2, 3, 4 | 1, 1, 2 |
| `buy` | Buy N upgrades | 6, 9, 13 | 1, 1, 2 |
| `stars` | Land N wedges with two stars or more | 8, 12, 17 | 1, 1, 2 |
| `rare` | Land N rare or legendary wedges | 5, 8, 11 | 1, 1, 2 |
| `storms` | Ride out N Maelstroms | 2, 3, 4 | 1, 1, 2 |
| `struck` | Strike N wedges in a Maelstrom | 12, 18, 26 | 1, 1, 2 |
| `hexes` | Outlast N curses | 1, 2, 2 | 1, 1, 2 |
| `twelve` | Bank N chains of 12 or more | 3, 4, 5 | 3, 4, 5 |
| `moths` | Land N glowing wedges | 25, 32, 40 | 3, 4, 5 |
| `gales` | Strike N wedges in a Maelstrom | 45, 60, 75 | 3, 4, 5 |
