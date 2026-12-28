# House Always Wins II: everything in the game (v2.3)

Generated from the game's own data. Money values are for voyage 1.

**To add something:** open `index.html` and search for `const DESIGN`. Each table below names the list to add to. The log book, the drafts and the shop read those lists, so a new entry appears in them by itself. A new wedge, upgrade, bottle or relic also needs an icon with the same id in the `ART` block just after it, and a wedge with a special effect needs its rule in `flat()` (what it pays) or `land()` (what it does).

## Contents
1. [Wedges](#1-wedges) 2. [Legendaries](#2-legendaries) 3. [Hazards](#3-hazards) 4. [Upgrades](#4-upgrades) 5. [Bells and duels](#5-bells-and-duels) 6. [Bottles](#6-bottles-random-events) 7. [Maelstrom](#7-maelstrom) 8. [Relics](#8-relics) 9. [Deeds](#9-deeds) 10. [Voyages](#10-voyages) 11. [How a landing is paid](#11-how-a-landing-is-paid)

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
| **Echo Shell** | `shell` | Uncommon | Pays what both neighbours pay. | Pays what both neighbours pay, ×1.5. | Pays what both neighbours pay, ×2. |
| **Gold Doubloon** | `gold` | Uncommon | Pays 9 coins. | Pays 22.5 coins. | Pays 54 coins. |
| **Storm Lantern** | `lantern` | Uncommon | Pays 3. Adds 2 extra links to your chain. | Pays 7.5. Adds 3 extra links to your chain. | Pays 18. Adds 4 extra links to your chain. |
| **Sunken Chest** | `chest` | Uncommon | Swells your haul by 25%. | Swells your haul by 40%. | Swells your haul by 55%. |
| **Lost Compass** | `compass` | Uncommon | Pays 1.5 for each different wedge on the wheel. | Pays 3.75 for each different wedge on the wheel. | Pays 9 for each different wedge on the wheel. |
| **Siren** | `siren` | Uncommon | Pays 3. Nothing can bite you for 2 spins. | Pays 7.5. Nothing can bite you for 3 spins. | Pays 18. Nothing can bite you for 4 spins. |
| **Drowned Mirror** | `mirror` | Uncommon | Copies the wedge opposite, ×1.5. | Copies the wedge opposite, ×2. | Copies the wedge opposite, ×2.5. |
| **Diving Bell** | `bell` | Uncommon | Pays 3. Fills 20% of the Maelstrom. | Pays 7.5. Fills 30% of the Maelstrom. | Pays 18. Fills 40% of the Maelstrom. |
| **Powder Keg** | `keg` | Uncommon | Pays 20, then blows your chain to nothing. | Pays 50, then blows your chain to nothing. | Pays 120, then blows your chain to nothing. |
| **Figurehead** | `figure` | Rare | Pays 2. Both neighbours always pay ×2. | Pays 5. Both neighbours always pay ×3. | Pays 12. Both neighbours always pay ×4. |
| **Drowned Crown** | `crown` | Rare | Pays 6. ×5 if your chain is 6 or longer. | Pays 15. ×5 if your chain is 6 or longer. | Pays 36. ×5 if your chain is 6 or longer. |
| **Moonstone** | `moon` | Rare | Multiplies your whole haul by 2. | Multiplies your whole haul by 2.5. | Multiplies your whole haul by 3. |
| **Golden Nautilus** | `nautilus` | Rare | Pays as much as the best other wedge on the wheel. | Pays as much as the best other wedge on the wheel, ×1.5. | Pays as much as the best other wedge on the wheel, ×2. |

## 2. Legendaries
List: `WEDGES`, with `r:4`. They can appear in any dredge from bell 2. The free dredge after bells 4 and 6 always holds one.

| Name | id | Rarity | ★ | ★★ | ★★★ |
|---|---|---|---|---|---|
| **Poseidon’s Trident** | `trident` | Legendary | Pays 8 for every shark and kraken on the wheel, then scares them off for 3 spins. | Pays 20 for every shark and kraken on the wheel, then scares them off for 4 spins. | Pays 48 for every shark and kraken on the wheel, then scares them off for 5 spins. |
| **Ghost Galleon** | `galleon` | Legendary | Pays 50% of every other wedge on the wheel, added together. | Pays 75% of every other wedge on the wheel, added together. | Pays 100% of every other wedge on the wheel, added together. |
| **The Captain’s Heart** | `heart` | Legendary | Pays 10. Doubles your chain, up to 10 extra links. | Pays 25. Doubles your chain, up to 15 extra links. | Pays 60. Doubles your chain, up to 20 extra links. |
| **The Black Sun** | `sun` | Legendary | Pays 10. The whole wheel glows for your next 2 spins. | Pays 25. The whole wheel glows for your next 3 spins. | Pays 60. The whole wheel glows for your next 4 spins. |
| **The Kraken’s Egg** | `egg` | Legendary | Pays 8, plus 1 for every bite you have taken this voyage, up to 60 bites. | Pays 20, plus 2.5 for every bite you have taken this voyage, up to 60 bites. | Pays 48, plus 6 for every bite you have taken this voyage, up to 60 bites. |

### Odds per card
| When | Common | Uncommon | Rare | Legendary |
|---|---|---|---|---|
| Bells 0 to 1 | 61.8% | 35.3% | 2.8% | 0.0% |
| Bell 2, no net | 61.5% | 35.1% | 2.8% | 0.5% |
| Bell 3, Stronger Net 3 | 41.7% | 51.0% | 6.2% | 1.1% |
| Bell 5, Stronger Net 5 | 34.9% | 56.2% | 7.6% | 1.3% |

Every dredge without a legendary raises the chance of the next one a little. A dredge costs $9 at first and 62% more each time.

## 3. Hazards
| Name | id | What it does |
|---|---|---|
| **Shark** | `shark` | Bites a chunk out of your haul and halves your chain. |
| **Kraken** | `kraken` | Drags your whole haul and chain to the bottom. |

A shark takes 50% of the haul before upgrades and the kraken takes 100%. A new shark joins the wheel after bells 3 and 5, and one more is there from the start on voyage 2 and deeper.

## 4. Upgrades
List: `UPGRADES`. "Opens" is how many bells you must have rung. Each level costs the growth number times the last.

| Name | id | Opens | Levels | First price | Last price | Growth | Level 1 | Max level |
|---|---|---|---|---|---|---|---|---|
| **Dead Man’s Wages** | `wages` | Start | 15 | $2 | $330 | ×1.42 | +100% base pay | +1500% base pay |
| **Paid by the Peg** | `peg` | Start | 8 | $6 | $160 | ×1.6 | each peg pays 4% of a coin | each peg pays 32% of a coin |
| **Whale Grease** | `grease` | Start | 7 | $12 | $340 | ×1.75 | 8% faster spins | 44% faster spins |
| **Heavier Anchor** | `chainup` | Start | 5 | $18 | $290 | ×2 | 24% less anchor slip | 75% less anchor slip |
| **Chain of Fools** | `fools` | Bell 1 | 8 | $80 | $2,700 | ×1.65 | +20% per chain link | +55% per chain link |
| **Brine-Soaked Ledger** | `brine` | Bell 1 | 12 | $120 | $15K | ×1.55 | +30% winnings | +360% winnings |
| **Shark Cage** | `cage` | Bell 1 | 5 | $150 | $1,600 | ×1.8 | sharks bite 43% | sharks bite 15% |
| **Stronger Net** | `net` | Bell 2 | 5 | $700 | $9,100 | ×1.9 | dredging costs 8% less, finds rarer | dredging costs 40% less, finds rarer |
| **The Barometer** | `baro` | Bell 2 | 1 | $840 | – | – | Maelstroms unlocked | – |
| **Hungry Glow** | `glow` | Bell 2 | 6 | $1,000 | $16K | ×1.75 | glowing wedge pays ×4 | glowing wedge pays ×9 |
| **Second Hand** | `hand2` | Bell 3 | 1 | $7,000 | – | – | a second pointer pays 60% | – |
| **Ghost Crew** | `crew` | Bell 3 | 1 | $8,400 | – | – | they spin and bank for you [A] | – |
| **Kraken’s Cut** | `bribe` | Bell 3 | 5 | $7,200 | $76K | ×1.8 | the kraken leaves you 12% | the kraken leaves you 60% |
| **High Water** | `tide` | Bell 3 | 10 | $8,000 | $550K | ×1.6 | ×1.4 winnings | ×5.0 winnings |
| **The Inner Compass** | `ring` | Bell 4 | 1 | $76K | – | – | a multiplier ring turns inside | – |
| **Eye of the Storm** | `eye` | Bell 4 | 6 | $60K | $850K | ×1.7 | Maelstroms last 7.8s | Maelstroms last 11.8s |
| **Falling Glass** | `glass` | Bell 4 | 5 | $68K | $570K | ×1.7 | Maelstrom every 22 good spins | Maelstrom every 14 good spins |
| **Pressure Hull** | `hull` | Bell 4 | 5 | $80K | $840K | ×1.8 | banking keeps 10% of your chain | banking keeps 50% of your chain |
| **Two-Faced Coin** | `twin` | Bell 5 | 8 | $400K | $11M | ×1.6 | 5% to pay double | 40% to pay double |
| **Abyssal Bullion** | `abyss` | Bell 5 | 10 | $360K | $19M | ×1.55 | ×1.5 base pay | ×6.0 base pay |
| **Twin Lure** | `glow2` | Bell 5 | 4 | $520K | $2.6M | ×1.7 | a second wedge glows, paying ×3 | a second wedge glows, paying ×6 |
| **Silk Bearings** | `silk` | Bell 5 | 5 | $400K | $3.3M | ×1.7 | 6% faster still | 27% faster still |
| **Third Hand** | `hand3` | Bell 6 | 1 | $3M | – | – | a third pointer pays 60% | – |
| **Compass Rose** | `rose` | Bell 6 | 6 | $1.6M | $20M | ×1.65 | inner ring +30% stronger | inner ring +180% stronger |
| **Trench Gold** | `trench` | Bell 6 | 8 | $1.4M | $38M | ×1.6 | ×1.6 winnings | ×5.8 winnings |

## 5. Bells and duels
Lists: `DUELS`, `CURSES`, `TOLL`. Land enough marks before the spins run out. If you lose, half the toll comes back and the next try has one more gold wedge.

| Bell | Duel | Toll | Marks to land | Spins | Gold wedges | Trick | Reward |
|---|---|---|---|---|---|---|---|
| 1 | **Calm Waters** | $45 | 2 | 5 | 5 | No tricks. He is only watching. | Free dredge |
| 2 | **Ink Cloud** | $450 | 3 | 6 | 5 | He clouds the wheel while it turns. | Free dredge |
| 3 | **Undertow** | $4,200 | 3 | 6 | 5 | The wheel turns back on itself. | Free dredge, and a new shark |
| 4 | **Drifting Marks** | $38K | 3 | 6 | 5 | The marks crawl while you aim. | Free dredge with a legendary |
| 5 | **Gale** | $330K | 3 | 6 | 5 | A faster wheel and a loose anchor. | Free dredge, and a new shark |
| 6 | **Black Spot** | $1.4M | 3 | 6 | 5 | Land on a black spot and lose a mark. | Free dredge with a legendary |
| 7 | **The Captain’s Own** | $6.8M | 4 | 8 | 5 | Every trick he has, one after another. | The surface, and a relic |

## 6. Bottles (random events)
List: `BOTTLES`. One floats past every 30 spins. Ten offer two choices, the other two offer none. "Spins of pay" means that many average landings at your current strength.

| Name | id | First choice | Second choice |
|---|---|---|---|
| **A Love Letter, Never Sent** | `letter` | **Read it:** Winnings doubled. For 15 spins. | **Sell it:** 20 spins of pay. At once. |
| **A Diver’s Helmet** | `helmet` | **Knock back:** Even odds: 50 spins of pay. Or lose a fifth of your purse. At once. | **Let him sleep:** Nothing can bite you. For 6 spins. |
| **The Captain’s Flask** | `flask` | **Drink:** Spins 35% faster. For 25 spins. | **Pour it out:** Winnings +40%. For 25 spins. |
| **A Chart With No Land** | `chart` | **Follow it:** One free dredge. At once. | **Burn it:** Two free upgrades. At once. |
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
- Striking an empty or toothed wedge locks you out for 1 second. The storm carries on.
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
| **Cracked Spyglass** | `spyglass` | Dredging costs 30% less. |
| **Hangman’s Knot** | `knot` | Every chain starts with 2 links. |
| **Bosun’s Whistle** | `whistle` | Spins are 12% faster. |
| **Storm in a Bottle** | `bottle` | Maelstroms come 25% sooner. |
| **Two Doubloons** | `doubloon` | Begin every voyage with two Gold Doubloons. |
| **The Ferryman’s Coin** | `coin2` | +8% chance to pay double. |

## 9. Deeds
List: `ACH`. There are 25, and each adds 4% to all winnings.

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

Coin value is $0.12 times Dead Man's Wages, Abyssal Bullion, Brine-Soaked Ledger, High Water, Trench Gold, deeds and relics.
