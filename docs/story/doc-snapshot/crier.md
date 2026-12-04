## Heard in Varrow (street talk)

One line a week in the week report.

| ID | text | when |
|---|---|---|
| `crier:start_iron` | The armorers on Anvil Row are short of iron. Iron costs 50% more for the whole game. | when start includes iron_short |
| `crier:start_reagents` | Apothecaries on Still Lane have more fen salts than they can sell. Reagents are cheap. | when start includes reagent_glut |
| `crier:start_timber` | Barges of oak from the bank's new forests pass the chain every morning. Timber is cheap. | when start includes timber_cheap |
| `crier:start_bread` | A baker on Fish Quay sells half-loaves at three quarters of the old price. Supplies are dear. | when start includes grain_dear |
| `crier:start_coop` | Porters on the river steps point out your hall to strangers and tell them who paid for your guild license. | when backer is coop |
| `crier:start_college` | Students at the college still talk about the fire that got your founders expelled. The Assay Office remembers it too. | when backer is college |
| `crier:start_veterans` | Old soldiers at the Copper Kettle drink to your guild, because your founders are buying. | when backer is veterans |
| `crier:veteran_song` | Veterans of Cassel Ford beg outside the Copper Kettle. Many old soldiers in Varrow need work. |  |
| `crier:assay_fees` | The Assay Office, which licenses magic in Varrow, has raised its fees on reagents again. The Arcanists at the college are angry about it. |  |
| `crier:almshouse` | The almshouse at Saint Oda's, the hospital church by the river gate, is full. It turned people away at the gate this week for the first time in living memory. |  |
| `crier:strongbox` | The Mudlarks, the scavengers who work the river flats, pulled an empty strongbox out of the mud at low tide. They sell what they find on the river, news included. |  |
| `crier:arrears` | A crier reads the Crown's late payments aloud in the market square. The Crown is falling behind on the debt. | when arrears clock > 45 |
| `crier:coin` | The lender's moneychangers are weighing every silver penny. Prices rise as trust in the coin falls. | when cointrust clock < 45 |
| `crier:chalk` | Someone chalked BREAD NOT BANKS across the lender's doors overnight. The Lower Town is close to rioting. | when unrest clock > 45 |
| `crier:mill` | Ostrander's has bought another mill on the river. The bank's hold on the city is growing. | when leverage clock > 30 |
| `crier:loaves` | Bakers have shortened their loaves by a finger to cover the grain levy. | when decree grain_levy in force |
| `crier:searches` | Soldiers at the river chain are searching every barge twice. Barges are queued back past the bend. | when decree martial_law in force |
| `crier:dole` | The bread dole queue in the Lower Town starts before dawn. The streets have been calm since the dole began. | when decree bread_dole in force |
| `crier:isbet` | Isbet Hobb was seen in the Treasury gallery again, taking notes. | when scene hobbs_arrive has happened and isbet status is 'alive' |
| `crier:ship` | A ship from Ostrander's home port is overdue. The bank's factors are short-tempered this week. |  |
| `crier:pensions` | Old soldiers' pensions are three quarters late. The Crown keeps promising to pay next quarter. |  |
| `crier:ice` | Ice has formed on the river chain. Supplies cost more in winter. | when ((week - 1) % 48) >= 36 |
| `crier:fair` | The summer wool fair at Harrowmere is smaller than last year, because the buyers from the coast stayed away. | when ((week - 1) % 48) >= 12 and ((week - 1) % 48) < 24 |
| `crier:default_talk` | Since the missed payment, every tavern argument ends with the same question: what will the bank take first? | when silver_lost |
| `crier:paid_talk` | People are still talking about the silver reaching the coast. Someone has written a popular song about it. | when silver_delivered |
