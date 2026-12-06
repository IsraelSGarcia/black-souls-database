const fs = require('fs');
const path = require('path');

// ============================================================================
// ⚠️ PROJECT PRINCIPLE: HIDING INFORMATION IS UNACCEPTABLE ⚠️
// ============================================================================
// This entire project operates on the principle that hiding information is forbidden.
// Suppressing warnings, adding exceptions, using heuristics to hide problems, or making
// assumptions about what should or shouldn't be reported is unacceptable. Every piece of
// data must be visible and properly mapped with documented sources. Nothing should be
// hidden from view, regardless of context, "known ranges", or convenience.
// ============================================================================

// ============================================================================
// IMPORTANT: TP (Technical Points) REMOVAL NOTICE
// ============================================================================
// TP (Technical Points) has been completely removed from this database.
// DO NOT add any TP-related functionality back, including:
// - Effect code 13 (Gain TP)
// - Trait code 13 (TP Regeneration)
// - Trait code 47 (TP Charge Rate)
// - Parameter IDs 31 (TP Gain Rate) and 32 (TP Charge Rate)
// - tpCost and tpGain properties on skills
// ============================================================================

// Load data files (lexically scoped module-level variables)
let systemData, statesData, skillsData, weaponsData, armorsData, enemiesData, itemsData, commonEventsData;

// Translate Japanese element names to English
const elementTranslations = {
    "物理": "Physical",
    "吸収": "Absorption",
    "炎": "Fire",
    "氷": "Ice",
    "雷": "Lightning",
    "": "Water", // Element #6 (empty in Japanese, but named Water)
    "睡眠特攻": "Sleep Bonus",
    "光": "Light",
    "闇": "Dark",
    "出血２倍": "Bleed x2",
    "獣特攻": "Beast Bonus",
    "ジャバウォック特攻": "Jabberwock Bonus",
    "スタン２倍": "Stun x2",
    "無防備特攻": "Vulnerable Bonus",
    "落下": "Fall",
    "毒特攻": "Poison Bonus",
    "レイピア特攻": "Rapier Bonus"
};

// Translate Japanese common event names to English
const commonEventTranslations = {
    "ソウル入手50": "Soul Acquisition 50",
    "ソウル入手200": "Soul Acquisition 200",
    "ソウル入手400": "Soul Acquisition 400",
    "ソウル入手800": "Soul Acquisition 800",
    "ソウル入手1000": "Soul Acquisition 1000",
    "ソウル入手2000": "Soul Acquisition 2000",
    "ソウル入手3000": "Soul Acquisition 3000",
    "ソウル入手5000": "Soul Acquisition 5000",
    "ソウル入手8000": "Soul Acquisition 8000",
    "ソウル入手10000": "Soul Acquisition 10000",
    "ソウル入手20000": "Soul Acquisition 20000",
    "ソウル入手25000": "Soul Acquisition 25000",
    "ソウル入手50000": "Soul Acquisition 50000",
    "ソウル入手250000": "Soul Acquisition 250000",
    "帰還の骨粉": "Return Bone Powder",
    "ステルス": "Stealth",
    "黒の灰": "Black Ash",
    "Sendam減らす（少女の写真）": "Reduce Sendam (Girl's Photo)",
    "兎の懐中時計": "Rabbit's Pocket Watch",
    "私をお飲み": "Drink Me",
    "私をお食べ": "Eat Me",
    "再思トランプ": "Reshuffle Trump",
    "サティロスちんぽ": "Satyr's Cock",
    "外なる者のソウル": "Soul of the Outer One",
    "黒のソウル": "Black Soul",
    "穢れた黒のソウル": "Defiled Black Soul",
    "緑のソウル": "Green Soul",
    "紫のソウル": "Purple Soul",
    "赤のソウル": "Red Soul",
    "青のソウル": "Blue Soul",
    "黄のソウル": "Yellow Soul",
    "灰のソウル": "Gray Soul",
    "白のソウル": "White Soul",
    "四葉のソウル": "Four-Leaf Soul",
    "処方薬": "Prescription Medicine",
    "少女の写真": "Girl's Photo",
    "夢のソウル": "Dream Soul",
    "Sendam調整": "Sendam Adjustment",
    "古王の骨粉": "Old King's Bone Powder",
    "リスの毛": "Squirrel's Fur",
    "仲間を呼ぶ": "Call Ally",
    "自爆発火": "Self-Destruct Ignition",
    "精神統一": "Mental Focus",
    "武装解除": "Disarm",
    "最期の太刀": "Final Blade",
    "sen上げるペンギン": "SEN Increase Penguin",
    "肉壁召喚": "Summon Meat Wall",
    "鎧外れる": "Armor Removed",
    "詠唱チャージ": "Chant Charge",
    "詠唱": "Chant",
    "助言求め": "Seek Advice",
    "ドードー走り": "Dodo Run",
    "ワーウルフ：頭投げる": "Werewolf: Head Throw",
    "擬態": "Mimicry",
    "擬態とく": "Advanced Mimicry",
    "自爆ボン": "Self-Destruct Bon",
    "自爆ビリ": "Self-Destruct Biri",
    "自爆ブ": "Self-Destruct Bu",
    "ソニビン捕食": "Sonibin Predation",
    "自爆ラース": "Self-Destruct Rarse",
    "自爆ハンプティ": "Self-Destruct Humpty",
    "丸呑みスイッチ": "Swallow Whole Switch",
    "狼を呼ぶ": "Summon Wolf",
    "りゅうせい発動": "Draco Meteor Activation",
    "帰還の手鏡": "Hand Mirror of Return",
    "ステ": "Stats",
    "罪人のソウル": "Sinner's Soul",
    "消えかけ": "Fading",
    "故も知らぬ": "Unknown",
    "故も知らぬ大きな": "Large Unknown",
    "名も無き戦士": "Nameless Warrior",
    "名も無き戦士大きな": "Large Nameless Warrior",
    "高名な騎士": "Famous Knight",
    "高名な騎士大きな": "Large Famous Knight",
    "勇敢な勇者": "Brave Hero",
    "勇敢な勇者大きな": "Large Brave Hero",
    "英雄の": "Hero's",
    "偉大な英雄": "Great Hero",
    
    // Summoning and Boss Common Events
    "ヘルブレスチャージ": "Hell Breath Charge",
    "ヘルブレス": "Hell Breath",
    "鼠仲間を呼ぶ": "Summon Rat Ally",
    "リィフ召喚": "Summon Leaf",
    "ドロシー召喚": "Summon Dorothy",
    "エルマ召喚": "Summon Elma",
    "ヴィクトリア召喚": "Summon Victoria",
    "グース召喚": "Summon Goose",
    "エリザベート召喚": "Summon Elizabeth",
    "カタリナ召喚": "Summon Katarina",
    "ジャンヌ召喚": "Summon Jeanne",
    "ミランダ召喚": "Summon Miranda",
    "紅ずきん召喚": "Summon Red Riding Hood",
    "ラスボス技回避チャージ": "Last Boss Skill Evasion Charge",
    "ラスボス技回避": "Last Boss Skill Evasion",
    "ラスボス技パリィチャージ": "Last Boss Skill Parry Charge",
    "ラスボス技パリィ": "Last Boss Skill Parry",
    "ラスボス技防御チャージ": "Last Boss Skill Guard Charge",
    "ラスボス技防御": "Last Boss Skill Guard",
    "ホテルイベント終わり": "Hotel Event End",
    "ポロ召喚": "Summon Polo"
};

const jpToEnDictionary = {
    // Mixed source names that require contextual cleanup after token translation.
    "街": " Street",
    "打ち": "",
    "たBeach": " Beach",
    "没都市": "logged City ",
    "空間": " Space",
    "テント": " Tent",
    "愛Event": "Love Event",
    "処刑ブタ": "Execution Pig",
    "太陽の騎士": "Sun Knight",
    "NorthWindの騎士": "North Wind Knight",
    "灰かぶりPrincessシンデレラ": "Cinderella Princess",
    "ハーメルンの笛吹き男": "Male Pied Piper of Hamelin",
    "白雪Princess": "Snow White Princess",
    "亀騎士アダマン": "Turtle Knight Adamant",
    "兎騎士ルミラージ": "Rabbit Knight Rumirage",
    "Dark Moonの騎士": "Dark Moon Knight",
    "デバッグ": "Debug",
    "熊": "Bear",
    "Talkingラフレシア": "Talking Rafflesia",
    "喋らないラフレシア": "Silent Rafflesia",
    "Shamanケト": "Shaman Keto",
    "ぱーてぃ": "Party",
    "リリス": "Lilith",
    "淫魔教会": "Demon Church",
    "ソウル位置": "Souls Position",
    "召喚": "Summon",
    "２階 BOSS": "2nd Floor Boss",
    "Old Slumsへの道": "Road to Old Slums",
    "復活Location記憶": "Remember Revival Location",
    "＋10にSlab1個": "+10: 1 Slab",
    "Bandersnatchドロップ": "Bandersnatch Drop",
    "ThiefのDagger": "Thief's Dagger",
    "グレートソード": "Greatsword",
    "ストームルーラー": "Storm Ruler",
    "アンドールのSword": "Andor's Sword",
    "Little Mermaidイケニエ": "Little Mermaid Sacrifice",
    "仲間増やす": "Increase Allies",
    "仲間減らす": "Decrease Allies",
    "Stealth解除": "Stealth Removal",
    "Summon Leaf習得": "Learn Summon Leaf",
    "Summon Leaf忘れる": "Forget Summon Leaf",
    "習得": "Learn",
    "忘れる": "Forget",
    "Scene: フェアリー": "Scene: Fairy",
    "フェアリー": "Fairy",
    "精Slave": "Spirit Slave",
    "性Slave": "Sex Slave",
    "姫Covenant": "Princess Covenant",
    "Remove": "Remove",
    "Level Up": "Level Up",
    "Cルート": "Route C",
    "ジャバウォックEvent": "Jabberwock Event",
    "紅ずきん": "Red Riding Hood",
    "Water Play Event：": "Water Play Event: ",
    "勇者": "Hero",
    "エルマ": "Elma",
    "ヴィク": "Vic",
    "ヴィクトリア": "Victoria",
    "リィフ": "Leaf",
    "ジャンヌ": "Jeanne",
    "ミランダ": "Miranda",
    "ラ・ベル": "La Belle",
    "Baphoメット": "Bapho Helmet",
    "個別エンド": "Individual Ending",
    "中)": " (Medium)",
    "男": "Male",
    "血吸いダニ": "Blood-Sucking Mite",
    "ハーピー": "Harpy",
    "飛竜": "Wyvern",
    "Bremenの音楽隊": "Bremen Town Musicians",
    "鎧を履いた騎士": "Armored Knight",
    "Bow兵": "Bow Soldier",
    "野獣アダム": "Beast Adam",
    "美Womanラ・ベル": "Beautiful Woman La Belle",
    "Snow White姫": "Snow White Princess",
    "Small人": "Small Human",
    "怪獣ベヒモス": "Monster Behemoth",
    "Lost Empire騎士": "Lost Empire Knight",
    "Katarina一向": "Katarina and Company",
    "殺人Doll": "Killer Doll",
    "オルトus": "Ortus",
    "魂のNoblewomanエリザベート": "Noblewoman Elizabeth",
    "Second time": "2nd encounter",
    "兎": "Rabbit",
    "医師ブラックウェル": "Doctor Blackwell",
    "門兵": "Gate Guard",
    "狡猾な猿": "Cunning Monkey",
    "ウミガメモドキ": "Mock Turtle",
    "串刺し公Womanクルティザンヌ": "The Pierced Countess Courtesan",
    "首狩りのビースト": "Head-Hunting Beast",
    "トカゲのBill": "Bill the Lizard",
    "猫": "Cat",
    "カエル": "Frog",
    "愚鳥ドド": "Foolish Bird Dodo",
    "ジキル博士": "Dr. Jekyll",
    "地獄のプリンス": "Prince of Hell",
    "怪物執事Archibald": "Monster Butler Archibald",
    "獣被りブッチャー": "Beast-Masked Butcher",
    "芋虫シーシャ": "Caterpillar Shisha",
    "鷲獅子グリフィ": "Griffin",
    "フランクリン・ボルヴォルト1世": "Franklin Volvort I",
    "邪竜ジャバウォック": "Evil Dragon Jabberwock",
    "釣り人": "Fisherman",
    "Shamanコットン": "Shaman Cotton",
    "クマのプーさん": "Winnie-the-Pooh",
    "HeartのQueenロリーナ": "Queen Lorina of Hearts",
    "溟海の捕食者シヴーチ": "Deep-Sea Predator Sivuuchi",
    "狂へる悪魔ハイド": "Mad Demon Hyde",
    "食人族Sonny Bean": "Cannibal Sonny Bean",
    "玩具のカエル": "Toy Frog",
    "拷問HouseBrownrigg": "Brownrigg Torture House",
    "Dark医者Harold": "Dark Doctor Harold",
    "Duchessマルガレーテ・フォン・ティロル": "Duchess Margarethe von Tirol",
    "Succubus獣ビクトリア": "Succubus Beast Victoria",
    "青ひげ": "Bluebeard",
    "かちかち山の狸": "Tanuki of Kachi-Kachi Mountain",
    "ルルイエの姫君ゾーア": "Princess Zoa of R'lyeh",
    "雪のQueenGerda": "Snow Queen Gerda",
    "心折れたSoldier": "Broken-Hearted Soldier",
    "おぞましいブレイディ": "Horrifying Brady",
    "暴魔Lingerina": "Rampaging Demon Lingerina",
    "受付": "Receptionist",
    "年寄りカキ": "Old Oyster",
    "２ 中BOSS": "2 Mid-Boss",
    "Radowitz City 上層●": "Radowitz City Upper Area",
    "Infinite Food物": "Infinite Food",
    "MourningのBeach": "Mourning's Beach",
    "紅城Frisell": "Red Castle Frisell",
    "血涙の池": "Pool of Blood Tears",
    "茸村": "Mushroom Village",
    "巨人のHouse BOSS": "Giant's House Boss",
    "Duchessの館": "Duchess's Mansion",
    "Hanover廃駅": "Hanover Abandoned Station",
    "チャールズTavern": "Charles's Tavern",
    "ChaosラスBoss": "Chaos Final Boss",
    "２ 地上": "2 Ground Floor",
    "４ 地上": "4 Ground Floor",
    "４ くりあ": "4 Clear",
    "７ー５": "7-5",
    "７ー６": "7-6",
    "Dead Ash復燃": "Dead Ash Rekindled",
    "Edithの部屋": "Edith's Room",
    "ロリーナの部屋": "Lorina's Room",
    "Alice's 部屋": "Alice's Room",
    "行方不明のノミ": "Missing Flea",
    "異世界への扉": "Door to Another World",
    "霧の森": "Misty Forest",
    "真!暗森": "True Dark Forest",
    "湖の森": "Lake Forest",
    "雪の森": "Snow Forest",
    "最深部 BOSS": "Deepest Area Boss",
    "５ くりあ": "5 Clear",
    "もり": "Forest",
    "ほうちょう": "Knife",
    "マシンガン": "Machine Gun",
    "NW Name Assignment ": "Name Assignment ",
    "EV 2, 3, 4, 5, 6 は魔物": "EV 2, 3, 4, 5, and 6 are monsters",
    "# SENの変動量": "# SEN Change Amount",
    "# 調整後のSEN": "# Adjusted SEN",
    "# 調整後のSENの色": "# Adjusted SEN Color",
    "# 現在のSENの色": "# Current SEN Color",
    "Jack倒すと開く": "Opens after defeating Jack",
    "Audioフェードイン": "Audio Fade In",
    "Chaosの魔WomanDorothy": "Chaos Witch Dorothy",
    "FrogのHeinリヒ": "Heinrich the Frog",
    "Death刑執行人ケッチ": "Death Executioner Ketch",
    "FearのFrederick": "Frederick of Fear",
    "天使の製造者アメリア": "Angel Maker Amelia",
    "虚ろのSoldierChristie": "Hollow Soldier Christie",
    "罪作りなWayne Wright": "Sinful Wayne Wright",
    "理髪師トッド": "Barber Todd",
    "邪竜狩りヴォーパル": "Evil Dragon Hunter Vorpal",
    "鈍色のGiant EagleEdith": "Dull Giant Eagle Edith",
    "猿殺しの大蟹": "Monkey-Slaying Giant Crab",
    "狼少年": "Wolf Boy",
    "欲張りな犬": "Greedy Dog",
    "拳の決闘士Byron": "Fist Duelist Byron",
    "Blackbeardエドワード": "Blackbeard Edward",
    "トランプ守護者": "Trump Guardian",
    "包帯のMale": "Bandaged Male",
    "犬Male": "Dog Male",
    "NobleWindのMale": "Noble Wind Male",
    "シロクマ": "Polar Bear",
    "蟹": "Crab",
    "ひよこ": "Chick",
    "にわとり": "Chicken",
    "扉": "Door",
    "葡萄の番獣": "Grape Guardian Beast",
    "酸術師Hague": "Acid Mage Hague",
    "灰かぶり姫": "Cinderella",
    "美WomanLa Belle": "Beautiful Woman La Belle",
    "魔WomanDorothy": "Witch Dorothy",
    "ギガース": "Gigas",
    "牛頭のDemon": "Bull-Headed Demon",
    "敵": "Enemy",
    "ベリオール": "Beriol",
    "ロプス": "Lops",
    "エリザベート": "Elizabeth",
    "亀": "Turtle",
    "者": "Adjudicator",
    "ドナル": "Donal",
    "復活": "Revival",
    "ソウル": "Souls",
    "開く": "Open",
    "獣": "Beast",
    "大蟹": "Giant Crab",
    "グレアム": "Graham",
    "医者": "Doctor",
    "ブラックウェル": "Blackwell",
    "守護者": "Guardian",
    "ベルマン": "Bellman",
    "番獣": "Guardian Beast",
    "シヴーチ": "Sivuuchi",
    "妊娠": "Pregnancy",
    "ステルス": "Stealth",
    "ヘルブレスチャージ": "Hell Breath Charge",
    "ホテルイベント終わり": "Hotel Event End",
    "ポロ召喚": "Summon Polo",
    "ヘルブレス": "Hell Breath",
    "鼠仲間を呼ぶ": "Call Rat Allies",
    "擬態とく": "Release Mimicry",
    "擬態": "Mimicry",
    "リィフ召喚": "Summon Leaf",
    "ドロシー召喚": "Summon Dorothy",
    "エルマ召喚": "Summon Elma",
    "ヴィクトリア召喚": "Summon Victoria",
    "グース召喚": "Summon Goose",
    "エリザベート召喚": "Summon Elizabeth",
    "カタリナ召喚": "Summon Katarina",
    "ジャンヌ召喚": "Summon Jeanne",
    "ミランダ召喚": "Summon Miranda",
    "紅ずきん召喚": "Summon Red Riding Hood",
    "ラスボス技回避チャージ": "Final Boss Skill Evasion Charge",
    "ラスボス技回避": "Final Boss Skill Evasion",
    "ラスボス技パリィチャージ": "Final Boss Skill Parry Charge",
    "ラスボス技パリィ": "Final Boss Skill Parry",
    "ラスボス技防御チャージ": "Final Boss Skill Guard Charge",
    "ラスボス技防御": "Final Boss Skill Guard",
    "ドロシー": "Dorothy",
    "ドロシー2": "Dorothy 2",
    "ドロシー3": "Dorothy 3",
    "紅ずきん": "Red Riding Hood",
    "ポロ": "Polo",
    "エリザベート": "Elizabeth",
    "イズ": "Is",
    "グース": "Goose",
    "ジャンヌ": "Jeanne",
    "創造神": "Creator God",
    "バフォメ": "Baphomet",
    "バフォメ2": "Baphomet 2",
    "月": "Moon",
    "$主人公": "$Protagonist",
    "妖精小": "Small Fairy",
    "$ミランダ": "$Miranda",
    "$グース": "$Goose",
    "$メイド": "$Maid",
    "$ドロシー": "$Dorothy",
    "紅": "Red",
    "$マッチ売り": "$Match Girl",
    "$カエル姫": "$Frog Princess",
    "ラプンツェル": "Rapunzel",
    "$白雪姫": "$Snow White",
    "$シンデレラ": "$Cinderella",
    "ベル": "Belle",
    "$ごすろり": "$Gothic Lolita",
    "$へんぜる": "$Hansel",
    "$ぐれーてる": "$Gretel",
    "$娼婦": "$Harlot",
    "2階 BOSS": "2nd Floor Boss",
    "RevivalLocation記憶": "Remember Revival Location",
    "Slab Location 全12": "Slab Location, All 12",
    "他2はLick Lick Pleaseから": "The other two are from Lick Lick Please",
    "魂のNoblewomanElizabeth2nd encounter": "Noblewoman Elizabeth, 2nd encounter",
    "罪作りなDonal": "Sinful Donal",
    "ケト": "Keto",
    "公爵蛙": "Duke Frog",
    "公爵魚": "Duke Fish",
    "ミミック": "Mimic",
    "パンプキン": "Pumpkin",
    "公爵コック": "Duke's Cook",
    "ブージャム": "Boojum",
    "人攫い": "Kidnapper",
    "ノミ": "Flea",
    "バッタ": "Locust",
    "おもちゃのカエル": "Toy Frog",
    "バイアクヘ": "Byakhee",
    "エイリアン": "Alien",
    "ハート配下": "Heart's Servant",
    "ブラックウェル": "Blackwell",
    "蜥蜴": "Lizard",
    "ドードー": "Dodo",
    "イモムシ": "Caterpillar",
    "イモムシ2": "Caterpillar 2",
    "公爵夫人": "Duchess",
    "ケーキ配下": "Cake Servant",
    "双子": "Twins",
    "卵": "Egg",
    "ハートの女王": "Queen of Hearts",
    "ハートのタルト": "Heart Tart",
    "帽子屋": "Hatter",
    "三日月": "Crescent Moon",
    "眠り鼠": "Dormouse",
    "グリフォン": "Griffin",
    "ウミガメ": "Mock Turtle",
    "赤の偶像": "Red Idol",
    "硝子瓶のビースト": "Glass Bottle Beast",
    "ットReward": " Reward",
    "Red城": "Red Castle ",
    "地上": "Ground Floor",
    "ー": "-",
    "階廊下": " Floor Corridor",
    "名前Event": "Name Event",
    "ヒロインEvent進行": "Heroine Event Progress",
    "消える": "Disappear",
    "減る": "Decrease",
    "増やす": "Increase",
    "お薬": "Medicine",
    "Event後": "After Event",
    "速度調整": "Speed Adjustment",
    "スタブ判定": "Stub Check",
    "最大ＨＰ計算": "Max HP Calculation",
    "墜DropDeath": "Fall Drop Death",
    "罠Death亡判定": "Trap Death Check",
    "パートナー解消": "Partner Dismissal",
    "穴増える": "Increase Holes",
    "を探る 何もない": "Search: Nothing",
    "話にならない": "No Conversation",
    "Revival": "Revival",
    "と現れる": "Appears With",
    "指輪装備しているか": "Ring Equipped Check",
    "奉仕": "Service",
    "監禁": "Captivity",
    "屍姦": "Necrophilia",
    "Consensual": "Consensual",
    "Assault": "Assault",
    "触手": "Tentacles",
    "にゃん": "Meow",
    "Swimsuit": "Swimsuit",
    "勝敗判定": "Win/Loss Check",
    "表カードめくる": "Flip Front Card",
    "裏カードめくる": "Flip Back Card",
    "マリー": "Marie",
    "監禁": "Captivity",
    "ノーデ": "Norde",
    "ドド": "Dodo",
    "シーシャ": "Shisha",
    "ロリーナ": "Lorina",
    "ビクトリア": "Victoria",
    "ジャバウォック": "Jabberwock",
    "プリケット": "Prickett",
    "バンスナ": "Bandersnatch",
    "メアリー": "Mary",
    "娘": "Daughter",
    "妹": "Younger Sister",
    "母": "Mother",
    "三": "Three",
    "カキ": "Oyster",
    "グリフィ": "Griffin",
    "奉仕": "Service",
    "妊娠": "Pregnancy",
    "勝敗": "Win/Loss",
    "アンド-ルのSword": "Andor's Sword",
    "攻撃+": "Attack +",
    "Temple Knight素質": "Temple Knight Talent",
    "Starting Attack+": "Starting Attack +",
    "チャ-ルズTavern": "Charles's Tavern",
    "ThreeWomanの部屋": "Three Women's Room",
    "EnemyのMax HP Calculation": "Enemy Max HP Calculation",
    "プレイヤ-Trap Death Check": "Player Trap Death Check",
    "Foggy Park 戻る": "Return to Foggy Park",
    "Transition速度ダウントラップ": "Transition Speed Down Trap",
    "Small鳥": "Small Bird",
    "Alice・Liddell": "Alice Liddell",
    "脱衣トランプ": "Strip Poker",
    "Victoria行動": "Victoria Action",
    "ム-ド上昇": "Mood Increase",
    "蛇神ランダム祟り": "Snake God Random Curse",
    "Prickett上向くだけ": "Prickett Only Looks Up",
    "Prickett下向くだけ": "Prickett Only Looks Down",
    "Nameless Forest飛び越え": "Jump Over Nameless Forest",
    "Nameless Forest 名前忘れ": "Nameless Forest Forget Name",
    "Nameless Forest 名前覚える": "Nameless Forest Remember Name",
    "ラド Transition": "Rad Transition",
    "ラドTransition": "Rad Transition",
    "Jab Jabの歌": "Jab Jab's Song",
    "Sewerじゃんぷ": "Sewer Jump",
    "スタッフロ-ル": "Staff Roll",
    "仲間難易度バフ解除": "Remove Ally Difficulty Buff",
    "学徒": "Student",
    "DaughterAlice幻覚": "Daughter Alice Hallucination",
    "Younger SisterAlice幻覚": "Younger Sister Alice Hallucination",
    "MotherAlice幻覚": "Mother Alice Hallucination",
    "Norde睡姦": "Norde Sleep Assault",
    "蛇神": "Snake God",
    "蛇神3P": "Snake God Threesome",
    "Lorinaトランプ": "Lorina Cards",
    "Dodo乳性交": "Dodo Breast Intercourse",
    "Shisha口性交": "Shisha Oral Intercourse",
    "ウミグリ3P": "Sea Griffin Threesome",
    "Jabberwock逆Captivity": "Jabberwock Reverse Captivity",
    "メリフィリア": "Melifilia",
    "メアリィオナホ": "Mary Sue Onahole",
    "這い寄る少Womanたち": "Creeping Small Women",
    "ディ-隠姦": "D hiding affair",
    "Prickettデ-ト": "Prickett Date",
    "Party話": "Party Conversation",
    "アイテムVariable登録": "Register Item Variable",
    "全アイテム減らす": "Decrease All Items",
    "アイテム戻!てくる": "Items Return",
    "ランダム魔物": "Random Monster",
    "魔物出現管理": "Monster Spawn Management",
    "次の階層へ": "To Next Floor",
    "アイテム": "Item",
    "装備": "Equipment",
    "魔書中身": "Grimoire Contents",
    "Depth上昇判定": "Depth Increase Check",
    "Boss Roomランダム": "Random Boss Room",
    "ランダム部屋配置": "Random Room Placement",
    "プレイヤ-ＩＤ記憶": "Remember Player ID",
    "ランダムＢＧＭ＆Weather": "Random BGM & Weather",
    "撤退": "Retreat",
    "Boss前Skeleton": "Boss前Skeleton",
    "Bossランダム": "Random Boss",
    "討取り": "Defeat",
    "ActorAttack加算": "Actor Attack Increase",
    "ラブト-ク": "Love Talk",
    "Actor現在HP": "Actor Current HP",
    "プレイヤ-Noblewoman判定": "Player Noblewoman Check",
    "媚薬": "Aphrodisiac",
    "ThreeMoonRabbitバニ-": "Three Moon Rabbit Bunny",
    "Duchess食事": "Duchess Meal",
    "Bill誘惑": "Bill Seduction",
    "Victoria逆Assault": "Victoria Reverse Assault",
    "Tea Partyハ-レム": "Tea Party Harem",
    "フロ-レンス": "Florence",
    "シヨ": "Shiyo",
    "ユニス": "Unis",
    "ライデン": "Raiden",
    "バニ-": "Bunny",
    "長Woman": "Elder Woman",
    "次Woman": "Next Woman",
    "ド-ル性処理": "Doll Sexual Processing",
    "リロ-ド": "Reload",
    "肉壁": "Flesh Wall",
    "LiddellHouseボタン記憶": "Remember Liddell House Button",
    "犬": "Dog",
    "Fire行き止まり": "Fire Dead End",
    "ミ☆": "*",
    "☆彡": "*",
    "青姦": "Outdoor Sex",
    "眼鏡有り": "With Glasses",
    "眼鏡無し": "Without Glasses",
    "ItemVariable登録": "Register Item Variable",
    "Item戻!てくる": "Items Return",
    "Boss前Skeleton": "Skeleton Before Boss",
    "討": "Defeat",
    "獲": "Acquire",
    "はHnn": " Hnn",
    "昼夜判定": "Day/Night Check",
    "おめめぶわ-": "Eyes Open",
    "カ-テン閉まる": "Curtain Closes",
    "カ-テンOpen": "Curtain Open",
    "高速": "Fast",
    "Sack Woman未遂": "Sack Woman Attempt",
    "☆ミ": "*",
    "☆☆ミ": "*",
    "Boss RoomランDam": "Random Boss Room",
    "ランDamＢＧＭ＆Weather": "Random BGM & Weather",
    "BossランDam": "Random Boss",
    "Aliceド-ル性Processing": "Alice Doll Sexual Processing",
    "Jack倒すとOpen": "Opens after defeating Jack",
    "JabCovenant時に出現": "Appears during Jabberwock Covenant",
    "Protagonistとシたいが素直になれないので": "Cannot be honest about wanting the Protagonist",
    "わざとここに設置した.": "Placed here intentionally.",
    "子山Sheep": "Small Mountain Sheep",
    "HeartのQueenLorina": "Queen Lorina of Hearts",
    "Blackbeardエドワ-ド": "Blackbeard Edward",
    "船乗り": "Sailor",
    "フクロウ": "Owl",
    "ダックワ-ス": "Duckworth",
    "リス": "Squirrel",
    "アライグマ": "Raccoon",
    "莠｡閠?さ繝?け": "Cross-Eyed Jack",
    "髱ｴ逎ｨ縺阪ヶ繝ｼ繝": "Blue-Eyed Boogie",
    "驤崎牡縺ｮ螟ｧ鮃ｲ繧､繝ｼ繝?ぅ繧ｹ": "Great Beast",
    "繝ｫ繝ｫ繧ｲ繧ｨ縺ｮ蟋ｫ蜷帙だ繝ｼ繧｢": "Princess Zoa of R'lyeh",
    "繝ｫ繝ｫ繧ｲ繧､縺ｮ蟋ｫ蜷帙だ繝ｼ繧｢": "Princess Zoa of R'lyeh",
    "繝ｫ繝ｫ繧､繧ｨ縺ｮ蟋ｫ蜷帙だ繝ｼ繧｢": "Princess Zoa of R'lyeh",
    "繝ｫ繝ｫ繧ｲ繧ｨ縺ｮ蟋ｫ蜷帙だ繝ｼ繧｢": "Princess Zoa of R'lyeh",
    "鮃ｲ迯?ｭ舌げ繝ｪ繝輔ぅ": "Griffin",
    "洋食器のPoison殺AdjudicatorGraham": "Poisoner Graham of Tableware",
    "蜿嶺ｻ": "Wanderer",
    "蛹?ｸｯ縺ｮ逕ｷ": "Masked Man",
    "迥ｬ逕ｷ": "Dog Man",
    "雋ｴ譌城｢ｨ縺ｮ逕ｷ": "Noble Man",
    "闊ｹ荵励ｊ": "Shallow Grave",
    "驥｣繧贋ｺｺ": "Horseman",
    "トランプGarden師": "Trump Gardener",
    "繝輔け繝ｭ繧ｦ": "Owl",
    "繝?繝?け繝ｯ繝ｼ繧ｹ": "Duckworth",
    "縺ｲ繧医％": "Chick",
    "縺ｫ繧上→繧": "Chicken",
    "繧ｭ繝?ロ": "Fox",
    "謇": "Self",
    "蜈": "Insect",
    "閭ｸ蜒": "Sculpture",
    "螟｢繝斐お繝ｭ": "Dream Pierrot",
    "ち-と": "Cheat",
    "4 くりあ": "4 Clear",
    "5 くりあ": "5 Clear",
    "ハ-ブ瓶補充": "Refill Herb Flask",
    "武器Item": "Weapon Item",
    "狼Remove": "Remove Wolf",
    "Hシ-ン": "H Scene",
    "立ち絵表示": "Show Character Portrait",
    "立ち絵消す": "Hide Character Portrait",
    "Double Soulsきゃんぺ-ン": "Double Souls Campaign",
    "Double Souls中": "Double Souls Active",
    "Death食プラント": "Death-Eating Plant",
    "アラクネ": "Arachne",
    "大蜘蛛": "Giant Spider",
    "ゴ-レム": "Golem",
    "デュラハン": "Dullahan",
    "烈火の騎士": "Knight of Blazing Fire",
    "サラマンダ-": "Salamander",
    "Insectｬ辷ｵ螟ｫ莠ｺ繝槭Ν繧ｬ繝ｬ繝ｼ繝??繝輔か繝ｳ繝ｻ繝?ぅ繝ｭ繝": "Insect Margarethe von Tirol",
    "トゥイ-ドルDam": "Tweedledum",
    "トゥイ-ドル・Dam": "Tweedledum",
    "トゥイ-ドル・D": "Tweedledee",
    "トゥイ-ドルD": "Tweedledee",
    "貅滓ｵｷ縺ｮ謐暮｣溯??す繝ｴ繝ｼ繝": "Deep-Sea Predator",
    "繝ｫ繝ｫ繧ｲ繧ｨ縺ｮ蟋ｫ蜷帙だ繝ｼ繧｢": "Princess Zoa of R'lyeh",
    "陝ｹ": "Squirrel",
    "繝ｪ繧ｹ": "Squirrel",
    "キツネ": "Fox",
    "繧ｫ繧ｵ繧ｵ繧ｮ": "Magpie",
    "カササギ": "Magpie",
    "胸像": "Bust",
    "2 中BOSS": "2 Mid-Boss",
    "Double Soulsきゃんぺ-ん": "Double Souls Campaign",
    "いくらSoulsを預けて頂けるので?": "How many Souls will you deposit?",
    "0じゃ二xになりませんよ-?": "Zero will not become two times.",
    "ちゃんと計算してくださいな": "Please calculate it correctly.",
    "そんなに持!ていないじゃないですか-": "You do not have that many.",
    "はい, お預かりしましたよ-.": "Yes, I have received them.",
    "ちゃんと後で二xにして返しますからね": "I will return them doubled later.",
    "繝医き繧ｲ縺ｮ繝薙Ν": "Lizard Bill",
    "諢夐ｳ･繝峨ラ": "Foolish Dodo",
    "繧ｦ繝溘ぎ繝｡繝｢繝峨く": "Mock Turtle",
    "繝吶Ν繝槭Φ": "Bellman",
    "迯｣陲ｫ繧翫ヶ繝?メ繝｣繝ｼ": "Beast-Masked Butcher",
    "髢?蜈ｵ": "Gate Guard",
    "闃玖勠繧ｷ繝ｼ繧ｷ繝｣": "Shisha",
    "蛹ｻ蟶ｫ繝悶Λ繝?け繧ｦ繧ｧ繝ｫ": "Doctor Blackwell",
    "繝医ぇ繧､繝ｼ繝峨Ν繝?繝?": "Tweedledum",
    "繝医ぇ繧､繝ｼ繝峨Ν繝?ぅ繝ｼ": "Tweedledee",
    "繝医Λ繝ｳ繝怜ｺｭ蟶ｫ": "Trump Courtier",
    "繝医Λ繝ｳ繝怜ｮ郁ｭｷ閠": "Trump Guardian",
    "繧｢繝ｩ繧､繧ｰ繝": "Raccoon",
    "逆Assault": "Reverse Assault",
    "Teacher is Hiding": "Teacher is Hiding",
    "ダム": "Dam",
    "ディ-": "D",
    "ウミ": "Sea",
    "グリ": "Griffin",
    "店": "Shop",
    "ジャブ": "Jab",
    "Corpse運びバ-ク": "Corpse-Carrying Bark",
    "呼鐘のBellman": "Bellman of the Call Bell",
    "Duchessマルガレ-テ・フォン・ティロル": "Duchess Margarethe von Tirol",
    "トゥイ-ドルダム": "Tweedledum",
    "遥かなるBeastラスカル": "Distant Beast Rascal",
    "屍": "Corpse",
    "少Woman": "Small Woman",
    "処理": "Processing",
    "短い": "Short ",
    "本の": "",
    "取りつけられた": "Attached ",
    "格闘武器": "Fighting Weapon",
    "倍": "x",
    "全部で": "Total ",
    "４本のClawが取りつけられた格闘武器": "Fighting weapon with four short claws attached",
    "4ClawがAttached Fighting Weapon": "Fighting weapon with four short claws attached",
    "Clawが": "Claws ",
    "防御": "Defense",
    "神殿騎士": "Temple Knight",
    "狩人": "Hunter",
    "デート中": "On a Date",
    "聖職者素質": "Cleric Talent",
    "戦士素質": "Warrior Talent",
    "神殿騎士素質": "Temple Knight Talent",
    "狩人素質": "Hunter Talent",
    "探索者素性": "Explorer Background",
    "もこもこ素質": "Mokomoko Talent",
    "時空ダンジョン用": "For the Space-Time Dungeon",
    "割合ダメージ": "Percentage Damage",
    "初期": "Starting ",
    "攻撃力": "Attack",
    "魔法防御": "Magic Defense",
    "素早さ": "Agility",
    "ソウルの矢": "Soul Arrow",
    "ソウルの光": "Soul Light",
    "魔力": "Magic",
    "アイテムをたくさん持つ": "Carries many items",
    "騎士素質": "Knight Talent",
    "盗賊素質": "Thief Talent",
    "初期攻撃防御": "Starting Attack and Defense",
    "初期素早さ": "Starting Agility",
    "初期運": "Starting Luck",
    "初期　装備はないが": "No starting equipment, but ",
    "全ステータス": "all stats",
    "装備はない": "no equipment",
    "火炎瓶": "Molotov Cocktail",
    "輸血薬": "Blood Transfusion",
    "出血止め": "Bleeding Suppressant",
    "毒消し": "Antidote",
    "鎮静剤": "Sedative",
    "帰還の骨粉": "Homeward Bone Dust",
    "少女の写真": "Girl's Photograph",
    "キャンディー": "Candy",
    // Supplementary Section Translations
    "喋る花": "Talking Flower",
    "亀騎士アダマン": "Adamant Turtle Knight",
    "兎騎士ルミラージ": "Rumirage Rabbit Knight",
    "飢餓のハイエナ": "Starving Hyena",
    "鉄の王様": "Iron King",
    "裸の王様": "Naked King",
    "ヘンゼル": "Hansel",
    "グレーテル": "Gretel",
    "誓約": "Covenant",
    "深度": "Depth",
    "アクター": "Actor",
    "出現条件": "Spawn Conditions",
    "条件終了": "End Conditions",
    "ヘングレ": "Hansel & Gretel",
    "特殊セリフ判定": "Special Dialogue Check",
    "亡者": "Undead",
    "マンドラゴラ": "Mandrake",
    "ダークフェアリー": "Dark Fairy",
    "アルラウネ": "Alraune",
    "溝ネズミ": "Sewer Rat",
    "カダヴァー": "Cadaver",
    "鉄騎士": "Iron Knight",
    "スフィンクス": "Sphinx",
    "デザートライダー": "Desert Rider",
    "ヒッポグリフ": "Hippogriff",
    "メドゥーサ": "Medusa",
    "暴れ猪": "Wild Boar",
    "死食鶏": "Carrion Crow",
    "ケンタウロス": "Centaur",
    "人食い蟻": "Man-Eating Ant",
    "皆殺しバッタ": "Slaughter Locust",
    "成虫": "Adult",
    "幼虫": "Larva",
    "猛Poison蝶": "Poisonous Butterfly",
    "グール": "Ghoul",
    "ガスト": "Gast",
    "骸骨": "Skeleton",
    "呪術師": "Shaman",
    "車輪骸骨": "Skeleton Wheel",
    "スノーエンジェル": "Snow Angel",
    "アイスゴーレム": "Ice Golem",
    "白ウサギ": "White Rabbit",
    "三日月の夢": "Crescent Moon Dream",
    "ケルピー": "Kelpie",
    "吸い尽くす者": "All-Consuming One",
    "ベルゼフフォ": "Beelzebub",
    "ダイダロス": "Daedalus",
    "天啓者": "Apocalyptist",
    "ニンゲン": "Human",
    "蠢く蝙蝠": "Wriggling Bat",
    "仄暗き悪魔": "Dimly Lit Demon",
    "サキュバス": "Succubus",
    "ドライアド": "Dryad",
    "スキュラ": "Scylla",
    "ダンジョン": "Dungeon",
    "ミストバタフライ": "Mist Butterfly",
    "ドラゴンバタフライ": "Dragon Butterfly",
    "オニヒトデ": "Crown-of-Thorns Starfish",
    "マーメイド": "Mermaid",
    "人食い魚": "Man-Eating Fish",
    "キメラ": "Chimera",
    "スノーホワイト": "Snow White",
    "焼灼の蟹": "Cauterizing Crab",
    "騎士素質": "Knight Talent",
    "盗賊素質": "Thief Talent",
    "魔術師素質": "Mage Talent",
    "一軒家": "House",
    "谷間の関所": "Valley Checkpoint",
    "篝火": "Bonfire",
    "レベルアップ": "Level Up",
    "簡易殺す": "Simple Kill",
    "メアリィ・スー": "Mary Sue",
    "潜む者": "Lurker",
    "サイクロプス": "Cyclops",
    "セラフィム": "Seraphim",
    "ハーメルンの笛吹き男": "Pied Piper of Hamelin",
    "NW名前指定": "NW Name Assignment",
    "喋る": "Talking",
    "花": "Flower",
    "南": "South",
    "西": "West",
    "東": "East",
    "北": "North",
    "墓地街Elixir": "Graveyard Town Elixir",
    "ピノッキオがオーナー": "Pinocchio is the owner",
    "ヴィルヘルム大橋": "Wilhelm Great Bridge",
    "不思議の国": "Wonderland",
    "透明になっていればスルーできる.": "Can be bypassed if invisible.",
    "監視された川": "Monitored River",
    "倒した": "Defeated",
    "裏庭": "Backyard",
    "キャラメイク": "Character Creation",
    "アリスの図書室": "Alice's Library",
    "ブレーメン家": "Bremen House",
    "ベヒモス通過": "Behemoth Passed",
    "黒き魂の集い所": "Gathering Place of Black Souls",
    "回想部屋": "Gallery Room",
    "地下室": "Basement",
    "塵海": "Sea of Dust",
    "グーStatsント": "Gootent",
    "Ａエンド": "Ending A",
    "Ｂエンド": "Ending B",
    "Ｃエンド": "Ending C",
    "ぱーてぃ": "Party",
    "Ｃルート": "Route C",
    "Trialの戦い": "Battle of Trial",
    "彼女の部屋": "Her Room",
    "Ｄルート": "Route D",
    "武器強化": "Weapon Upgrade",
    "武器アイテム増やす": "Increase Weapon/Item",
    "武器アイテム減らす": "Decrease Weapon/Item",
    "篝火転送": "Bonfire Warp",
    "篝火転送減らす": "Decrease Bonfire Warp",
    "アイテム購入": "Item Purchase",
    "射精": "Ejaculation",
    "ソウル取り戻す": "Retrieve Souls",
    "ソウル位置": "Souls Position",
    "すぅーっと消える": "Fade Out",
    "もこもこに乗る": "Ride Mokomoko",
    "もこもこ降りる": "Dismount Mokomoko",
    "勝ちイベ": "Victory Event",
    "負けイベ": "Defeat Event",
    "リィフ外す": "Remove Leaf",
    "喰われる": "Devoured",
    "黒の騎士復活まで5分": "5 minutes until Black Knight revives",
    "刺し殺す": "Stab to Death",
    "Dorothy外す": "Remove Dorothy",
    "エルマ外す": "Remove Elma",
    "リィフレベルアップ": "Leaf Level Up",
    "Dorothyレベルアップ": "Dorothy Level Up",
    "エルマレベルアップ": "Elma Level Up",
    "リィフソウル供給": "Leaf Soul Feed",
    "リィフソウル供給２": "Leaf Soul Feed 2",
    "リィフホテル": "Leaf Hotel",
    "エルマレイプ": "Elma Non-consensual",
    "エルマお礼": "Elma Reward",
    "エルマソウル供給": "Elma Soul Feed",
    "エルマソウル供給２": "Elma Soul Feed 2",
    "エルマホテル": "Elma Hotel",
    "ヴィクレイプ": "Victoria Non-consensual",
    "ヴィク和姦": "Victoria Consensual",
    "ヴィクソウル供給": "Victoria Soul Feed",
    "ヴィクソウル供給２": "Victoria Soul Feed 2",
    "ヴィクホテル": "Victoria Hotel",
    "グースレイプ": "Goose Non-consensual",
    "グース和姦": "Goose Consensual",
    "グースソウル供給": "Goose Soul Feed",
    "グースソウル供給２": "Goose Soul Feed 2",
    "グースホテル": "Goose Hotel",
    "エリザベートレイプ": "Elisabeth Non-consensual",
    "エリザベート褒美": "Elisabeth Reward",
    "エリザベートソウル供給": "Elisabeth Soul Feed",
    "エリザベートソウル供給２": "Elisabeth Soul Feed 2",
    "エリザベートホテル": "Elisabeth Hotel",
    "Katarina和姦": "Katarina Consensual",
    "ジャンヌレイプ": "Jeanne Non-consensual",
    "ジャンヌ和姦": "Jeanne Consensual",
    "ジャンヌソウル供給": "Jeanne Soul Feed",
    "ジャンヌソウル供給２": "Jeanne Soul Feed 2",
    "ジャンヌホテル": "Jeanne Hotel",
    "ミランダソウル供給": "Miranda Soul Feed",
    "ミランダソウル供給２": "Miranda Soul Feed 2",
    "ミランダホテル": "Miranda Hotel",
    "紅ずきん寝レイプ": "Red Riding Hood Sleeping Non-consensual",
    "紅ずきんレイプ２": "Red Riding Hood Non-consensual 2",
    "紅ずきんProstitution": "Red Riding Hood Prostitution",
    "アリス犯す": "Alice Non-consensual",
    "アリスご褒美": "Alice Reward",
    "アリス和姦": "Alice Consensual",
    "ラ・ベルレイプ": "La Belle Non-consensual",
    "カエル姫誓約": "Frog Princess Covenant",
    "ラプンツェル誓約": "Rapunzel Covenant",
    "White姫誓約": "White Princess Covenant",
    "シンデレラ逆レイプ": "Cinderella Reverse Non-consensual",
    "紅ずきんソウル供給": "Red Riding Hood Soul Feed",
    "紅ずきんソウル供給２": "Red Riding Hood Soul Feed 2",
    "紅ずきんホテル": "Red Riding Hood Hotel",
    "北Windの騎士": "North Wind Knight",
    "魂の貴婦人エリザベートSecond": "Lady of Souls Elisabeth Second",
    "魔女Dorothy": "Witch Dorothy",
    "魔女の使い": "Witch's Familiar",
    "黒の尖兵Lindamear2nd": "Black Vanguard Lindamear 2nd",
    "ポロ": "Polo",
    "紅ずきん死を悟る": "Red Riding Hood Realizes Death",
    "グレーテル犯す": "Gretel Non-consensual",
    "千匹の仔を孕みし森の黒山羊": "Black Goat of the Woods with a Thousand Young",
    "ネームウィンドウ": "Name Window",
    "醜いアヒルの子": "Ugly Duckling",
    "ジャック": "Jack",
    "ピーター・パン": "Peter Pan",
    "王者シンドバッド": "King Sinbad",
    "ロバの王様": "Donkey King",
    "マッチ売りの少女": "Little Match Girl",
    "パトラッシュ": "Patrasche",
    "カエルのお姫様": "Frog Princess",
    "髪長姫ラプンツェル": "Rapunzel",
    "シンデレラ": "Cinderella",
    "エリザベート・バートリー": "Elisabeth Bathory",
    "心失くしのブリキ": "Heartless Tin Man",
    "臆病なライオン": "Cowardly Lion",
    "知恵遅れの案山子": "Brainless Scarecrow",
    "鍛冶屋ロプス": "Blacksmith Lopes",
    "堕落した賢者": "Corrupted Sage",
    "Whiteの王子": "Prince White",
    "黒の尖兵Lindamear": "Black Vanguard Lindamear",
    "黒の審判者ハイン": "Black Adjudicator Hein",
    "黒の教戒師エズワルド": "Black Preacher Eswald",
    "傀儡子ピノッキオ": "Puppeteer Pinocchio",
    "人形": "Doll",
    "聖女の護衛オックス": "Saint's Guard Ox",
    "聖女の護衛ベリオール": "Saint's Guard Belial",
    "聖女Katarina": "Saint Katarina",
    "Chaosの魔女Dorothy": "Witch of Chaos Dorothy",
    "放浪騎士イズ": "Wandering Knight Is",
    "黄金のガチョウ": "Golden Goose",
    "聖獣ジャンヌ・ダルク": "Holy Beast Jeanne d'Arc",
    "淫魔獣ヴィクトリア": "Succubus Beast Victoria",
    "陰月の騎士Oentius": "Knight of the Dark Moon Oentius",
    "罪背負いのヴィルト": "Sin-Bearer Wirt",
    "時計鰐": "Clock Crocodile",
    "魔獣ヴィルト": "Beast Wirt",
    "退廃主": "Decadent Lord",
    "色情魔サティロス": "Satyr Satyrus",
    "ロプスの鍛冶場": "Lopes' Forge",
    "ロスト城門": "Lost Castle Gate",
    "ロスト中間": "Lost Middle",
    "ロスト最奥": "Lost Deepest Area",
    "黒の裁判所": "Black Court",
    "Darknessの入り口": "Entrance to Darkness",
    "必ずEV001にすること": "Must be EV001",
    "1.ヘングレ": "1. Hansel & Gretel",
    "死体": "Corpse",
    "貴婦人": "Noblewoman",
    "貴族": "Noble",
    "教徒": "Believer",
    "国民": "Citizen",
    "邪神": "Evil God",
    "子供": "Child",
    "お人好しのエリン": "Good-Natured Erin",
    "立ち直った勇者": "Recovered Hero",
    "名も無き商人": "Nameless Merchant",
    "教戒師エズワルド": "Preacher Eswald",
    "盗賊": "Thief",
    "Prostitution婦": "Prostitute",
    "死んだ眼をしている男性": "Man with Dead Eyes",
    "街の兵士": "Town Soldier",
    "男主": "Male Protagonist",
    "女": "Woman",
    "エルマの母": "Elma's Mother",
    "使用人": "Servant",
    "死にかけのWarrior": "Dying Warrior",
    "老人": "Old Man",
    "ネロ": "Nero",
    "れべる上限": "Level Cap",
    "サムライ": "Samurai",
    "アーチャー": "Archer",
    "シーフ": "Thief",
    "僧侶": "Cleric",
    "魔道士": "Mage",
    "賢者": "Sage",
    "よわい": "Weak",
    "紅ずきんの家": "Red Riding Hood's House",
    "地下牢": "Dungeon",
    "地底世界クン・ヤン": "Underground World K'n-yan",
    "真実の家": "House of Truth",
    "デバッグ": "Debug",
    "マッチ屋": "Match Shop",
    "裸の王": "Naked King",
    "Jacob廃坑": "Jacob Abandoned Mine",
    "ウサギ穴": "Rabbit Hole",
    "室内": "Indoor",
    "シーン：": "Scene: ",
    "アリス": "Alice",
    "犯す": "Rape",
    "ご褒美": "Reward",
    "和姦": "Consensual",
    "寝レイプ": "Sleeping Non-consensual",
    "レイプ２": "Non-consensual 2",
    "逆レイプ": "Reverse Non-consensual",
    "レイプ": "Non-consensual",
    "お礼": "Thanks",
    "ソウル供給２": "Soul Feed 2",
    "ソウル供給": "Soul Feed",
    "ホテル": "Hotel",
    "褒美": "Reward",
    "誓約Lv": "Covenant Lv",
    "出現条件": "Spawn Conditions",
    "スイッチ": "Switch",
    "変数": "Variable",
    "死んだ眼をしている": "with Dead Eyes",
    "男性": "Man",
    "街の": "Town ",
    "兵士": "Soldier",
    "男主": "Male Protagonist",
    "使用人": "Servant",
    "死にかけの": "Dying ",
    "ロプスの": "Lopes' ",
    "鍛冶場": "Forge",
    "ロスト": "Lost ",
    "城門": "Castle Gate",
    "中間": "Middle",
    "最奥": "Deepest Area",
    "黒の": "Black ",
    "裁判所": "Court",
    "の入り口": " Entrance",
    "入り口": "Entrance",
    "必ず": "Must be ",
    "にすること": "",
    "特殊セリフ判定": "Special Dialogue Check",
    "1.ヘングレ": "1. Hansel & Gretel",
    "お人好しのエリン": "Good-Natured Erin",
    "立ち直った勇者": "Recovered Hero",
    "名も無き商人": "Nameless Merchant",
    "教戒師": "Preacher ",
    "エズワルド": "Eswald",
    "Prostitution婦": "Prostitute",
    "エルマの母": "Elma's Mother",
    "グーStatsント": "Gootent",
    "Ａエンド": "Ending A",
    "Ｂエンド": "Ending B",
    "Ｃエンド": "Ending C",
    "ぱーてぃ": "Party",
    "Ｃルート": "Route C",
    "Trialの戦い": "Battle of Trial",
    "彼女の部屋": "Her Room",
    "Ｄルート": "Route D",
    "墜落部屋": "Crash Room",
    "霧の公園": "Foggy Park",
    "オックス・ウォード学院": "Oxward Academy",
    "精神病棟": "Mental Ward",
    "月面": "Moon Surface",
    "嘆きのBeach": "Beach of Mourning",
    "オイスターの腐死海": "Rotten Sea of Oysters",
    "古き羊の店": "Old Sheep Shop",
    "リデル墓地": "Liddell Cemetery",
    "ロスト城": "Lost Castle",
    "廃墟街": "Ruined Town",
    "屠殺場": "Slaughterhouse",
    "オズの国": "Land of Oz",
    "チェシャの家": "Cheshire's House",
    "クイーンランド": "Queenland",
    "ワンダーランド": "Wonderland",
    "夢の狭間": "Interstice of Dreams",
    "夢": "Dream",
    "海の底": "Sea Bottom",
    "竜宮城": "Ryugu Castle",
    "クン・ヤン": "K'n-yan",
    "トール神殿": "Thor Temple",
    "ジギスムント城": "Sigismund Castle",
    "ジギスムント": "Sigismund",
    "ブランブル城": "Bramble Castle",
    "赤の女王の城": "Red Queen's Castle",
    "心臓": "Heart",
    "脳ミソ": "Brain",
    "聖森": "Sacred Forest",
    "暗黒の鍾乳洞": "Dark Limestone Cave",
    "下水道入り口": "Sewer Entrance",
    "北": "North",
    "東": "East",
    "南": "South",
    "西": "West",
    "ゴーテルの塔": " Gothel's Tower",
    "ポセイドンホテル": "Poseidon Hotel",
    "ヘルサ砂漠": "Helsa Desert",
    "白雪城": "Snow White Castle",
    "ロストエンパイア": "Lost Empire",
    "淫腐街": "Slums",
    "旧淫腐街": "Old Slums",
    "ベヒモス牧場": "Behemoth Ranch",
    "白雪の庭": "Snow White's Garden",
    "下水道": "Sewer",
    "ジークフリート大橋": "Siegfried Great Bridge",
    "オズの魔女": "Witch of Oz",
    "アリスの図書室": "Alice's Library",
    "ブレーメン家": "Bremen House",
    "黒き魂 of 集い所": "Gathering Place of Black Souls",
    "黒き魂の集い所": "Gathering Place of Black Souls",
    "回想部屋": "Gallery Room",
    "地下室": "Basement",
    "塵海": "Sea of Dust",
    " Trial": " Trial",
    "彼女の部屋": "Her Room",
    "誓約": "Covenant",
    "個別エンド": "Individual Ending",
    "レイス": "Wraith",
    "背徳者": "Debauchee",
    "信仰者": "Believer",
    "深遠の騎士": "Abyssal Knight",
    "Poison蜘蛛": "Poison Spider",
    "Dark霊": "Dark Spirit",
    "ハクタク": "Hakutaku",
    "死天使": "Death Angel",
    "天翼の石像": "Heavenly Winged Statue",
    "Darkness物質": "Darkness Matter",
    "失敗作": "Failure",
    "ヴィレッジャ": "Villager",
    "リザードマン": "Lizardman",
    "ネコマタ": "Nekomata",
    "ピクシー": "Pixy",
    "聖Woman": "Saintly Woman",
    "逃走成功率増加": "Escape Success Rate Increase",
    "処刑バサミ": "Execution Scissors",
    "小": "Small",
    "すぅー": "Fade",
    "ケルベロス": "Cerberus",
    "疫病ネズミ": "Plague Rat",
    
    // Core weapon/armor descriptions
    "巨人族の英雄が使ったとされる重Axe": "A heavy Axe said to have been used by a giant hero.",
    "幅広の刃をもった鋼鉄製の長Spear": "A long steel Spear with a wide blade.",
    "Sword士たちの生き血を吸ってきた魔性のKatana": "A demonic Katana that has sucked the lifeblood of warriors.",
    "鋼板を加工して作った帽子": "A hat made from processed steel plates.",
    "鉄の鎖を組み上げて作った鎧": "Armor made by assembling iron chains.",
    "堅木を重ね合わせて作った盾": "A shield made by layering hardwood.",
    
    // Additional locations, events, comments
    "燻りの森": "Smoldering Forest",
    "Child部屋": "Child's Room",
    "ProstitutionSmall屋": "Prostitution Hut",
    "テニエル橋": "Tenniel Bridge",
    "終わらないお茶会": "Never-ending Tea Party",
    "童話庫": "Fairy Tale Treasury",
    "プレイヤー初期位置": "Player Initial Position",
    "家": "House",
    "外": "Outside",
    "Ｇエンド": "Ending G",
    "Ｂルート": "Route B",
    "浸Water": "Submerged",
    "食屍鬼の巣": "Ghoul's Nest",
    "ボス部屋": "Boss Room",
    "宇宙": "Outer Space",
    "虚無": "Void",
    "棺": "Coffin",
    "離れの牢獄": "Isolated Prison",
    "居間": "Living Room",
    "１階廊下": "1F Hallway",
    "玄関": "Entrance",
    "２階廊下": "2F Hallway",
    "自室": "My Room",
    "次Womanの部屋": "Second Daughter's Room",
    "三Womanの部屋": "Third Daughter's Room",
    "長Womanの部屋": "Eldest Daughter's Room",
    "Ｈエンド": "Ending H",
    "ラスト": "Last",
    "フォグon": "Fog ON",
    "敵SwitchOFF": "Enemy Switch OFF",
    "武器レシピ追加": "Add Weapon Recipe",
    "Dream霊出現": "Dream Spirit Spawns",
    "悪Dream霊SwitchOFF": "Evil Dream Spirit Switch OFF",
    "悪Dream霊出現": "Evil Dream Spirit Spawns",
    "脱出２": "Escape 2",
    "脱出": "Escape",
    "屋根": "Roof",
    "宝箱中身": "Chest Contents",
    "死": "Death",
    "ユニス強姦": "Unis Assault",
    "リデル家Location移動": "Liddell House Area Transition",
    "リデル家Event": "Liddell House Event",
    "崩壊": "Collapse",
    "Event通過": "Event Passed",
    "AAAーーー": "AAA---",
    "AaAOAAAAーーーー?": "AaAOAAAA----?",
    "ーーー": "---",
    "ーーーー": "----",
    "全滅処理": "Game Over Processing",
    "個別エンド": "Individual Ending",
    
    // BS1 comments and locations
    "アクターレベル代入": "Assign Actor Level",
    "現在仲間レベル代入": "Assign Current Companion Level",
    "周回プレイ準備": "Prepare for New Game Plus",
    "Marianna監禁": "Marianna Imprisonment",
    "ヘングレフェラ": "Hansel & Gretel Oral",
    "Water遊びEvent": "Water Play Event",
    "外す": "Remove",
    "アリスの家": "Alice's House",
    "お茶会": "Tea Party",
    "アリスの庭": "Alice's Garden",
    "お茶会BOSS": "Tea Party BOSS",
    "アリスの寝室": "Alice's Bedroom",
    "女王の城": "Queen's Castle",
    "図書室": "Library",
    "ブレーメンの家": "Bremen's House",
    "ブレーメン": "Bremen",
    "地下": "Basement",
    "ロスト帝国": "Lost Empire",
    "ロスト街": "Lost Town",
    "ロスト城": "Lost Castle",
    "グースの家": "Goose's House",
    "グース": "Goose",
    "荒野の狼": "Steppenwolf",
    "荒野": "Steppe",
    "聖女の庵": "Saint's Hermitage",
    "庵": "Hermitage",
    "聖堂": "Sanctuary",
    "聖女の部屋": "Saint's Room",
    "ジギスムント城": "Sigismund Castle",
    "ブランブル城": "Bramble Castle",
    "中庭": "Courtyard",
    "庭": "Garden",
    "バルコニー": "Balcony",
    "塔": "Tower",
    "最上階": "Top Floor",
    "ボス": "Boss",
    "捨てられの森": "Abandoned Forest",
    "ヤーコプ廃坑": "Jacob Abandoned Mine",
    "秘密の花園": "Secret Garden",
    "アトランティカ": "Atlantica",
    "祈り主": "Prayer Master",
    "骸骨迷宮": "Skeleton Labyrinth",
    "穢れ沼": "Defiled Swamp",
    "サバトの森庭": "Sabbat Forest Garden",
    "暗黒の入り口": "Entrance to Darkness",
    "原盤": "Slab",
    "場所": "Location",
    "全１２": "Total 12",
    "秘密のFlower園１": "Secret Garden 1",
    "秘密のフラワー園": "Secret Garden",
    "他２はぺろぺろちょうだいから": "Other 2 are from licking",
    "騎士の剣": "Knight's Sword",
    "短刀": "Dagger",
    "魔神刀": "Demonic Sword",
    "パルチザン": "Partisan",
    "大鉄球": "Large Iron Ball",
    "肉断ち大斧": "Butcher Great Axe",
    "ハンスの機関銃": "Hans' Machine Gun",
    "陰月の剣": "Dark Moon Sword",
    "魔術師の杖": "Mage's Staff",
    "ハンターボウ": "Hunter's Bow",
    "シールドバンカー": "Shield Bunker",
    "ヘルカイザー": "Hell Kaiser",
    "リンダメア": "Lindamear",
    
    // Additional locations and events
    "ヴィルヘルム": "Wilhelm",
    "ロプスの": "Lopes' ",
    "鍛冶屋": "Blacksmith",
    "真実": "Truth",
    "娼館": "Brothel",
    "胎児の夢": "Dream of the Fetus",
    "マッチ屋": "Match Shop",
    "不思議": "Wonder",
    "アリスの": "Alice's ",
    "図書": "Library",
    "塵": "Dust",
    "オックス": "Ox",
    "ウォード": "Ward",
    "精神": "Mental",
    "病棟": "Ward",
    "嘆き": "Mourning",
    "オイスター": "Oyster",
    "古き": "Old ",
    "羊の店": "Sheep Shop",
    "羊": "Sheep",
    "リデル": "Liddell",
    "墓地": "Cemetery",
    "チェシャ": "Cheshire",
    "クイーン": "Queen",
    "ワンダー": "Wonder",
    "狭間": "Interstice",
    "底": "Bottom",
    "竜宮": "Ryugu",
    "トール": "Thor",
    "神殿": "Temple",
    "ジギス": "Sigis",
    "ムント": "mund",
    "ブラン": "Bramble",
    "ブル": "Castle",
    "赤の": "Red ",
    "女王": "Queen",
    "魔女の": "Witch's ",
    "使い": "Familiar",
    "尖兵": "Vanguard",
    "黒山羊": "Black Goat",
    "醜い": "Ugly",
    "アヒル": "Duck",
    "シンド": "Sin",
    "バッド": "bad",
    "心失": "Heartless",
    "臆病": "Cowardly",
    "知恵": "Brainless",
    "案山子": "Scarecrow",
    "審判": "Adjudicator",
    "ハイン": "Hein",
    "教戒": "Preacher",
    "エズ": "Es",
    "ワルド": "wald",
    "傀儡": "Puppeteer",
    "ピノ": "Pinocchio",
    "キオ": "",
    "護衛": "Guard",
    "陰月": "Dark Moon",
    "時計": "Clock",
    "鰐": "Crocodile",
    "淫魔": "Succubus",
    "サティ": "Satyr",
    "ロス": "us",
    "裁判": "Court",
    "名も": "Nameless",
    "無き": "",
    "商人": "Merchant",
    "強姦": "Assault",
    "移動": "Transition",
    "崩壊": "Collapse",
    "通過": "Passed",
    "お茶": "Tea ",
    "会": "Party",
    "寝室": "Bedroom",
    "ハンス": "Hans",
    "機関": "Machine ",
    "銃": "Gun",
    "大斧": "Great Axe",
    "陰": "Dark ",
    "月": "Moon",
    "大鷲": "Giant Eagle",
    "妊婦": "Pregnant Woman",
    "落": "Drop",
    "分身": "Clone",
    "混沌": "Chaos",
    "カタリナ": "Katarina",
    "車輪": "Wheel",

    "<HP回復無効:100>": "<HP Recovery Nullified: 100>",
    "<使用者効果 2>": "<Caster Effect 2>",
    "<攻撃ID変更:131>": "<Attack ID Change: 131>",
    "<攻撃ID変更:154>": "<Attack ID Change: 154>",
    "<攻撃ID変更:243>": "<Attack ID Change: 243>",
    "<攻撃ID変更:283>": "<Attack ID Change: 283>",
    "<攻撃ID変更:286>": "<Attack ID Change: 286>",
    "<攻撃ID変更": "<Attack ID Change",
    "<自動蘇生:500,42,100>": "<Auto-Revive: 500, State 42, 100% chance>",
    "<自動蘇生:self.mhp*3/4,0>": "<Auto-Revive: 75% Max HP, State 0>",
    "<自動蘇生破損:100>": "<Auto-Revive Break: 100% chance>",
    "自動蘇生破損": "Auto-Revive Break",
    "自動蘇生": "Auto-Revive",
    "死んだ回数30": "Death count: 30",
    "死んだ回数": "Death count",
    "ステルス:150": "Stealth: 150",
    "ソウル二倍": "Double Souls",
    "ドロップ二倍": "Double Drops",
    "一閃（敵専用）": "Flash (Enemy Only)",
    "カルマブレイク（敵専用）": "Karma Break (Enemy Only)",
    "ドラゴンスキン": "Dragonskin",
    "聖騎士の御旗": "Holy Knight's Banner",
    "刀技.敵単体に対して強力な攻撃.": "Katana skill. A powerful attack to a single enemy.",
    "刀技。敵単体に対して強力な攻撃。": "Katana skill. A powerful attack to a single enemy.",
    "風神": "Wind God",
    "砂漠": "Desert",
    "スキル１番は［攻撃］コマンドを選択したときに使用されます。": "Skill #1 is used when the [Attack] command is selected.",
    "スキル２番は［防御］コマンドを選択したときに使用されます。": "Skill #2 is used when the [Guard] command is selected.",
    "ステート１番はＨＰが０になったときに自動的に付加されます。": "State #1 is automatically applied when HP becomes 0.",
    "らすぼすパリィ技チャージ": "Last Boss Parry Charge",
    "らすぼす回避技チャージ": "Last Boss Evasion Charge",
    "らすぼす防御技チャージ": "Last Boss Guard Charge",
    "ラスボスパリィ技": "Last Boss Parry",
    "ラスボス回避技": "Last Boss Evasion",
    "ラスボス防御技": "Last Boss Guard",
    "カタリナの車輪チャージ": "Katarina's Wheel Charge",
    "場所：プロローグ、淫腐街": "Location: Prologue, Slums",
    "場所：聖森": "Location: Sacred Forest",
    "白雪の庭": "Snow White's Garden",
    "白雪城": "Snow White Castle",
    "白雪": "Snow White",
    "暗黒の鍾乳洞": "Dark Limestone Cave",
    "暗黒": "Darkness",
    "下水道入り口": "Sewer Entrance",
    "下水道": "Sewer",
    "名も無きデーモン": "Nameless Demon",
    "水着イベント全て終わる": "All swimsuit events completed",
    "水着": "Swimsuit",
    "水": "Water",
    "風俗": "Brothel",
    "風": "Wind",
    "大地の力を秘めた魔法のハンマー。": "A magical hammer harboring the power of the earth.",
    "大地の力": "Earth Power",
    "大地": "Earth",
    "氷結": "Freeze",
    "氷の力": "Ice Power",
    "氷": "Ice",
    "雷の力": "Thunder Power",
    "雷": "Thunder",
    "炎の力": "Fire Power",
    "炎": "Fire",
    "人魚姫の空間では召還できない。": "Cannot be summoned in Little Mermaid's space.",
    "人魚姫": "Little Mermaid",
    "この形態に、攻撃すると反撃される。": "Attacking this form triggers a counterattack.",
    "反撃": "Counterattack",
    "売春": "Prostitution",
    "プロローグ": "Prologue",
    "淫腐町": "Slums",
    "旧淫腐町": "Old Slums",
    "淫腐街": "Slums",
    "旧淫腐街": "Old Slums",
    "淫腐": "Slums",
    "捨てられの森　エリザベートイベント": "Abandoned Forest, Elizabeth Event",
    "捨てられの森": "Abandoned Forest",
    "捨てられ森": "Abandoned Forest",
    "捨てられ": "Abandoned",
    "アトランティカ": "Atlantica",
    "歌う骨": "Singing Bone",
    "腐海": "Rotten Sea",
    "カラミール": "Calamir",
    "バフォ": "Bapho",
    "ピラミッド頂上": "Pyramid Peak",
    "愚かな王子": "Foolish Prince",
    "ロストエンパイアリィフ": "Lost Empire Leaf",
    "ロストエンパイア": "Lost Empire",
    "これを持っていると個別ＥＤがＢＡＤＥＮＤになる。": "Possessing this leads to the BAD END for individual endings.",
    "心折れた勇者": "Broken-Hearted Hero",
    "マリアンナ": "Marianna",
    "祈り主": "Prayer",
    "柵 of fenceで捕まってる": "Captured inside the fence",
    "柵の仲で捕まってる。触れ合い可能": "Captured inside the fence. Interaction possible.",
    "バトル可能": "Battle possible",
    "ヒロイン全員が可愛いと言う": "All heroines say cute",
    "アイバーン砦": "Fort Ivarn",
    "アイバーン": "Ivarn",
    "透明状態": "Invisible State",
    "Gothelの塔": "Gothel's Tower",
    "ゴーテルの塔": "Gothel's Tower",
    "ゴーテル": "Gothel",
    "Helsa砂漠": "Helsa Desert",
    "ヘルサ": "Helsa",
    "ドロシー家": "Dorothy's House",
    "ドロシー": "Dorothy",
    "聖森": "Sacred Forest",
    "大聖堂": "Cathedral",
    "サバトの森庭": "Sabbat Forest Garden",
    "秘密の花園": "Secret Garden",
    "暗黒 of Limestone Cave": "Dark Limestone Cave",
    "西風の名を冠する魔法 of claw": "A magical claw bearing the name of the west wind.",
    "グリフォンの紋章が刻まれた鋼 of shield": "A steel shield engraved with the emblem of a Griffon.",
    "巨人族 of heroが使ったとされる重斧。": "A heavy axe said to have been used by the giants' hero.",
    "戦闘用に作られた両刃 of axe": "A double-edged axe made for combat.",
    "魔法 of metal Mythrilで作られた長槍。": "A spear made of magical metal Mythril.",
    "銘をもたない細身 of sword": "A slender katana with no brand name.",
    "穢れ沼": "Defiled Swamp",
    "サバト": "Sabbat",
    "ラスダン": "Final Dungeon",
    "終点": "Terminus",
    "魔女の家": "Witch's House",
    "赤ずきんの家": "Red Riding Hood's House",
    "主人公": "Protagonist",
    "味方": "Ally",
    "浜辺": "Beach",
    "かばう": "Cover",
    "ぺろぺろちょうだい！でのちいさなメダル的立場": "Lick Lick Please! Small Medal position",
    "ぺろぺろちょうだい": "Lick Lick Please",
    "ぺろぺろ": "Lick Lick",
    "アリス of Protection": "Blessing of Alice",
    "アリスの加護": "Blessing of Alice",
    "天使の加護": "Angelic Blessing",
    "守られている": "Protected",
    "守護のカメレオン": "Chameleon of Protection",
    "ヤーコプ": "Jacob",
    "紅ずきんが仲間になると出ていく。": "Leaves once Red Riding Hood joins.",
    "紅ずきんの母親": "Red Riding Hood's Mother",
    "鉄のハンス": "Iron Hans",
    "鉄壁の守り": "Iron Wall Guard",
    "鎧を来た猫": "Cat Wearing Armor",
    "隠れる": "Hide",
    "食いしばり": "Endure",
    "骸骨迷宮": "Skeleton Labyrinth",
    "魔法反射": "Magic Reflect",
    "エリクシール": "Elixir",
    "オーエンティウス": "Oentius",
    "カタリナ": "Katarina",
    "ヘルカイザー": "Hell Kaiser",
    "ヘルブレス": "Hell Breath",
    "ベヒモス牧場": "Behemoth Ranch",
    "ホテルポセイドン": "Poseidon Hotel",
    "ポセイドンホテル": "Poseidon Hotel",
    "2回目": "2nd encounter",
    "二回目": "2nd encounter",
    "仲間になる": "Joins the party",
    "会心回避": "Critical Evasion",
    "会心率上昇2": "Critical Rate Up 2",
    "会心率上昇１００": "Critical Rate 100% Up",
    "会心率上昇": "Critical Rate Up",
    "内なる大力": "Inner Great Strength",
    "凍解状態になる": "Becomes unfrozen",
    "凍解": "Thaw",
    "加速": "Acceleration",
    "召喚中": "Summoned",
    "呪術師セト": "Sorcerer Seth",
    "セト": "Seth",
    "回復逆転。": "Recovery Reversal.",
    "回避率上昇": "Evasion Rate Up",
    "大型盾": "Large Shield",
    "大蛇": "Giant Snake",
    "恐怖": "Fear",
    "手封": "Seal Hands",
    "挑発": "Taunt",
    "暴走した狼。": "A wolf that went berserk.",
    "暴走２": "Berserk 2",
    "暴走": "Berserk",
    "死を悟る。": "Accepts death.",
    "沈黙": "Silence",
    "減速": "Slow",
    "脆弱": "Fragile",
    "虚弱": "Weakness",
    "試練": "Trial",
    "霧に飲まれて魔獣化。": "Consumed by fog and transforms.",
    "Wind神": "Wind God",
    "HP再生": "HP Regeneration",
    "HP再生rasubosu": "HP Regeneration (Last Boss)",
    "MP再生": "MP Regeneration",
    "“打ち砕くもの”の異名をもつ戦神の槌。": "The hammer of the god of war, known by the alias 'The Crusher'.",
    "こうもり": "Bat",
    "なめし皮で作られたベスト。": "A vest made of tanned leather.",
    "なめし皮で作られた帽子。": "A hat made of tanned leather.",
    "なめし皮を重ねて組んだ鎧。": "Armor constructed by layering tanned leather.",
    "にかわで固めた硬皮のベスト。": "A stiff leather vest hardened with glue.",
    "りゅうせいぐん": "Draco Meteor",
    "りゅうせいぐんチャージ": "Draco Meteor (Charge)",
    "アイアンクロウ": "Iron Claw",
    "アイアンシールド": "Iron Shield",
    "アイアンブレスト": "Iron Breastplate",
    "アイアンヘルム": "Iron Helm",
    "アイアンメイル": "Iron Mail",
    "アサシンダガー": "Assassin Dagger",
    "アースブレイカー": "Earthbreaker",
    "インプ": "Imp",
    "ウィスプ": "Wisp",
    "ウェアウルフ": "Werewolf",
    "ウォーハンマー": "Warhammer",
    "ウッドシールド": "Wood Shield",
    "ウッドスタッフ": "Wood Staff",
    "エルブンボウ": "Elven Bow",
    "エレメンタルマント": "Elemental Cloak",
    "オーガ": "Ogre",
    "オーク": "Orc",
    "ガーゴイル": "Gargoyle",
    "キマイラ": "Chimera",
    "クリムゾンアクス": "Crimson Axe",
    "クロスボウ": "Crossbow",
    "グリフォンの紋章が刻まれた鋼の盾。": "A steel shield engraved with the emblem of a Griffon.",
    "ゲイザー": "Gazer",
    "コカトリス": "Cockatrice",
    "ゴースト": "Ghost",
    "サハギン": "Sahagin",
    "サレット": "Sallet",
    "サークレット": "Circlet",
    "ショートソード": "Short Sword",
    "ショートボウ": "Short Bow",
    "スケルトン": "Skeleton",
    "スタン": "Stun",
    "スパイクシールド": "Spike Shield",
    "スピア": "Spear",
    "スライム": "Slime",
    "セスタス": "Cestus",
    "ゾンビ": "Zombie",
    "ターバン": "Turban",
    "ダガー": "Dagger",
    "チェインコイフ": "Chain Coif",
    "チェインメイル": "Chain Mail",
    "デーモン": "Demon",
    "ドラグーン": "Dragoon",
    "ドラゴンスケイル": "Dragon Scale",
    "ドラゴンバックラー": "Dragon Buckler",
    "ドラゴンファング": "Dragon Fang",
    "ナイトシールド": "Knight Shield",
    "ナイトヘルム": "Knight Helm",
    "ナイフ": "Knife",
    "ハルバード": "Halberd",
    "ハンドアクス": "Hand Axe",
    "ハードレザー": "Hard Leather",
    "ハーミットローブ": "Hermit Robe",
    "バグナウ": "Bagh Nakh",
    "バックラー": "Buckler",
    "バトルアクス": "Battle Axe",
    "バルディッシュ": "Bardiche",
    "バンダナ": "Bandana",
    "パペット": "Puppet",
    "パルチザン": "Partisan",
    "ピースメイカー": "Peacemaker",
    "ファルシオン": "Falchion",
    "フォースワンド": "Force Wand",
    "フリントロック": "Flintlock",
    "フレイル": "Flail",
    "ブリガンダイン": "Brigandine",
    "ブロンズキャップ": "Bronze Cap",
    "ブロンズブレスト": "Bronze Breastplate",
    "プレートメイル": "Plate Mail",
    "ホーネット": "Hornet",
    "ホーリーランス": "Holy Lance",
    "マインゴーシュ": "Main Gauche",
    "マスケット": "Musket",
    "ミスリルのかぎ爪が仕込まれた手甲。": "Gauntlets fitted with Mythril claws.",
    "ミスリルアクス": "Mythril Axe",
    "ミスリルキャップ": "Mythril Cap",
    "ミスリルクロウ": "Mythril Claw",
    "ミスリルサークレット": "Mythril Circlet",
    "ミスリルシールド": "Mythril Shield",
    "ミスリルスピア": "Mythril Spear",
    "ミスリルソード": "Mythril Sword",
    "ミスリルナイフ": "Mythril Knife",
    "ミスリルバックラー": "Mythril Buckler",
    "ミスリルブレスト": "Mythril Breastplate",
    "ミスリルヘルム": "Mythril Helm",
    "ミスリルボウ": "Mythril Bow",
    "ミスリルメイス": "Mythril Mace",
    "ミスリルメイル": "Mythril Mail",
    "ミスリルロッド": "Mythril Rod",
    "ミスリル銀糸で編まれた帽子。": "A hat woven from Mythril silver threads.",
    "ミミック": "Mimic",
    "ミランダ斧": "Miranda Axe",
    "メイス": "Mace",
    "ヤドリギの老木から作られた杖。": "A staff crafted from an old mistletoe tree.",
    "ラウンドシールド": "Round Shield",
    "ラミア": "Lamia",
    "ルーンブレード": "Rune Blade",
    "レザーアーマー": "Leather Armor",
    "レザーキャップ": "Leather Cap",
    "レザーバンダナ": "Leather Bandana",
    "レザーベスト": "Leather Vest",
    "ロングソード": "Longsword",
    "ロングボウ": "Longbow",
    "ヴァンパイア": "Vampire",
    "一般防具": "General Armor",
    "七支刀": "Seven-Branched Sword",
    "三日月型の刃をもつ戦斧。": "A battle axe with a crescent-shaped blade.",
    "不死身": "Immortal",
    "伐採に使う小型の斧。": "A small axe used for logging.",
    "冒険者の服": "Adventurer's Clothes",
    "出血": "Bleeding",
    "刀": "Katana",
    "刀身にルーン文字の刻まれた剣。": "A sword with runic letters engraved on its blade.",
    "剣": "Sword",
    "剣士たちの生き血を吸ってきた魔性の刀。": "A demonic katana that has sucked the lifeblood of swordsmen.",
    "力貯め": "Charge Power",
    "勝利と災厄をもたらす魔剣。": "A magic sword that brings victory and disaster.",
    "反りのある刀身をもつ幅広の剣。": "A broadsword with a curved blade.",
    "古の老賢者が身につけていたローブ。": "A robe worn by an ancient wise sage.",
    "古代魔法文明の技術で作られた額飾り。": "A forehead ornament crafted with technology from the ancient magic civilization.",
    "名のある刀匠に鍛えられた業物の刀。": "A masterfully crafted katana forged by a renowned swordsmith.",
    "吸収": "Absorption",
    "堅木を重ね合わせて作った盾。": "A shield made by layering hardwood together.",
    "大クラゲ": "Giant Jellyfish",
    "大グモ": "Giant Spider",
    "大サソリ": "Giant Scorpion",
    "大ネズミ": "Giant Rat",
    "妖刀ムラマサ": "Demon Blade Muramasa",
    "妖精の森に生える霊木から作られた弓。": "A bow made from spiritual wood growing in the fairy forest.",
    "威力を高めた戦闘用の長弓。": "A combat longbow designed for increased power.",
    "守りの霧": "Mist of Protection",
    "小型盾": "Small Shield",
    "巨人族の英雄が使ったとされる重斧。": "A heavy axe said to have been used by the giants' hero.",
    "幅広 of heavy axe" : "A heavy axe said to have been used by the giants' hero.",
    "幅広の刀身をもつ戦闘用の短刀。": "A combat dagger with a broad blade.",
    "幅広の刃をもった鋼鉄製の長槍。": "A steel halberd with a broad blade.",
    "弓": "Bow",
    "強力なバネで矢を射出する石弓。": "A crossbow that shoots arrows with a powerful spring.",
    "影の国に伝わる魔力を帯びた槍。": "A magical spear handed down in the Land of Shadows.",
    "戦闘不能": "Incapacitated",
    "戦闘用に作られた両刃の斧。": "A double-edged axe made for combat.",
    "戦闘用に作られた鋼鉄のハンマー。": "A steel hammer made for combat.",
    "打撃力を高めた金属製の棍棒。": "A metal club designed to increase striking force.",
    "拳頭にトゲがついたグローブ。": "Gloves with spikes attached to the knuckles.",
    "攻撃を受け流すこともできる短剣。": "A dagger that can also parry attacks.",
    "攻撃を受け流すための小型盾。": "A small shield meant for parrying attacks.",
    "斧": "Axe",
    "斬馬刀": "Zanbato",
    "日常生活にも使えるナイフ。": "A knife that can also be used in everyday life.",
    "普段着": "Casual Clothes",
    "暗殺者が好んで使う漆黒の短刀。": "A jet-black dagger preferred by assassins.",
    "暗闇": "Blindness",
    "暗黒": "Darkness",
    "月の女神の名を冠する白銀の弓。": "A silver bow bearing the name of the goddess of the moon.",
    "木綿で作られた厚手のローブ。": "A thick robe made of cotton.",
    "木綿のローブ": "Cotton Robe",
    "杖": "Staff",
    "柄の先に鎖で鉄球をつないだ打撃武器。": "A striking weapon with an iron ball attached to the end of the handle by a chain.",
    "極楽鳥の羽がついたオシャレな帽子。": "A stylish hat with a bird of paradise feather.",
    "槌": "Hammer",
    "槍": "Spear",
    "樫の木で作られた堅い杖。": "A sturdy staff made of oak.",
    "毒": "Poison",
    "毛皮で作られた帽子。": "A hat made of fur.",
    "毛皮の帽子": "Fur Hat",
    "消費MP減": "MP Consumption Down",
    "混乱": "Confusion",
    "滅びた王国に伝わる剣。行動回数追加+20%": "A sword handed down in a ruined kingdom. Extra Action +20%",
    "火打ち式の旧式拳銃。": "An obsolete flintlock pistol.",
    "無銘の刀": "Unbranded Katana",
    "燃焼": "Burning",
    "爪": "Claw",
    "物理": "Physical",
    "物理回避": "Physical Evasion",
    "狩猟用に作られた短めの弓。": "A shorter bow designed for hunting.",
    "狼の爪": "Wolf Claw",
    "異常防止": "Ailment Prevention",
    "異様な大きさの大斧。": "A giant axe of unusual size.",
    "白き神 of spear": "A holy spear blessed by the White God.",
    "白き神の祝福を受けた聖なる槍。": "A holy spear blessed by the White God.",
    "真紅に染め上げられた戦斧。": "A battle axe dyed crimson.",
    "睡眠": "Sleep",
    "短い４本の爪が取りつけられた格闘武器。": "A martial weapon fitted with four short claws.",
    "短剣": "Dagger",
    "破壊力に優れた太刀。": "A katana of excellent destructive power.",
    "破邪の力を秘めた古代刀。": "An ancient sword harboring the power to dispel evil.",
    "神聖": "Holy",
    "穂先に斧頭の取りつけられた槍。": "A spear with an axe head attached to the tip.",
    "突きに特化させた短めの槍。": "A short spear specialized for thrusting.",
    "竜の皮膚から作られた帽子。": "A hat made of dragon skin.",
    "竜の鱗から作られた兜。": "A helm made of dragon scales.",
    "竜の鱗から作られた小型盾。": "A small shield made of dragon scales.",
    "竜の鱗から作られた胸当て。": "A breastplate made of dragon scales.",
    "竜の鱗から作られた鎧。": "Armor made of dragon scales.",
    "竜巻の名を冠する魔法の短剣。": "A magic dagger bearing the name of the tornado.",
    "竜牙の拳頭をもつ手甲。": "Gauntlets with dragon-fang knuckles.",
    "竜鱗の兜": "Dragon Scale Helm",
    "竜鱗の鎧": "Dragon Scale Armor",
    "精神集中を助ける宝珠のついた杖。": "A staff with a gem that aids concentration.",
    "精霊王の力が宿る究極のマント。": "The ultimate cloak harboring the power of the Elemental King.",
    "紅ずきんのほうちょう": "Red Riding Hood's Kitchen Knife",
    "絹で作られた上質なマント。": "A high-quality cloak made of silk.",
    "絹のマント": "Silk Cloak",
    "羽根付き帽子": "Feathered Hat",
    "胃液": "Gastric Juice",
    "虎徹": "Kotetsu",
    "血塗られた包丁。即死+80%": "A blood-stained kitchen knife. Instant Death +80%",
    "術士のローブ": "Conjurer's Robe",
    "術者の魔力を増幅させる銀製の杖。": "A silver staff that amplifies the caster's magical power.",
    "表面に攻撃用のトゲがついた円盾。": "A round shield with offensive spikes on its surface.",
    "裏地にルーン文字が刻まれたローブ。": "A robe with runic letters engraved on its lining.",
    "西風の名を冠する魔法の爪。": "A magical claw bearing the name of the west wind.",
    "西風の名を冠する魔法の爪": "A magical claw bearing the name of the west wind.",
    "賢者の石が埋め込まれた魔杖。": "A magical staff embedded with a Philosopher's Stone.",
    "賢者の額冠": "Sage's Diadem",
    "身につけた者の魔力を高める髪飾り。": "A hair ornament that increases the magical power of the wearer.",
    "軽くて扱いやすい刀身の短い剣。": "A light, easy-to-use sword with a short blade.",
    "軽装防具": "Light Armor",
    "通気性の高い布の服。": "Highly breathable cloth clothing.",
    "過酷な旅にも耐えられる丈夫な服。": "Durable clothing that can withstand harsh journeys.",
    "重ねて巻きつけて頭を守る厚手の布。": "A thick cloth wrapped repeatedly to protect the head.",
    "重装防具": "Heavy Armor",
    "鉄で作られたリング状 of diadem": "An iron ring-shaped forehead ornament.",
    "鉄で作られたリング状の額飾り。": "An iron ring-shaped forehead ornament.",
    "鉄の枠で補強した木製の円盾。": "A wooden round shield reinforced with an iron frame.",
    "鉄の鎖を組み上げて作った鎧。": "Armor made by assembling iron chains.",
    "銀の髪飾り": "Silver Hairpin",
    "銃": "Gun",
    "銃士に支給される歩兵銃。": "An infantry rifle issued to musketeers.",
    "銅 of hairpin": "Bronze Hairpin",
    "銅の髪飾り": "Bronze Hairpin",
    "銘をもたない細身の刀。": "A slender katana with no brand name.",
    "鋭い切れ味を誇る戦闘用の長剣。": "A combat longsword boasting sharp cutting edge.",
    "鋼板から打ち出した鉄の胸当て。": "An iron breastplate forged from steel plate.",
    "鋼板で補強したなめし皮製の服.": "Clothing made of tanned leather reinforced with steel plates.",
    "鋼板で補強したなめし皮製の服。": "Clothing made of tanned leather reinforced with steel plates.",
    "鋼板を加工して作った帽子。": "A hat made by processing steel plates.",
    "鋼鉄のかぎ爪が仕込まれた手甲。": "Gauntlets with built-in steel claws.",
    "鋼鉄製の兜。": "A steel helm.",
    "鋼鉄製の盾。": "A steel shield.",
    "鋼鉄製の鎧。": "A steel armor.",
    "雷の力": "Thunder Power",
    "雷": "Thunder",
    "霊子を弾丸 in gun": "A magical gun that converts spiritual particles into bullets.",
    "霊子を弾丸に換えて撃ち出す魔銃。": "A magical gun that converts spiritual particles into bullets.",
    "霊木の杖": "Spiritual Wood Staff",
    "霊銀の太刀": "Mithril Katana",
    "霊銀銃": "Mithril Gun",
    "青銅で作られた粗末な胸当て。": "A cheap breastplate made of bronze.",
    "青銅で作られた髪飾り。": "A hair ornament made of bronze.",
    "青銅で補強された帽子。": "A hat reinforced with bronze.",
    "頭部を覆う鉄鎖で編まれたフード。": "A hood woven with iron chains covering the head.",
    "額を守る布製のハチマキ。": "A cloth headband protecting the forehead.",
    "額を守る皮製のハチマキ.": "A leather headband protecting the forehead.",
    "額を守る皮製のハチマキ。": "A leather headband protecting the forehead.",
    "風の力": "Wind Power",
    "風": "Wind",
    "食人花": "Man-eating Flower",
    "騎兵が使用するカービン銃。": "A carbine rifle used by cavalry.",
    "騎士が身につける板金鎧。": "Plate armor worn by knights.",
    "騎士が身につける装飾された兜。": "A decorated helm worn by knights.",
    "魔刃ヴォーテクス": "Demon Blade Vortex",
    "魔剣ティルヴィング": "Magic Sword Tyrfing",
    "魔力貯め": "Magic Charge",
    "魔弓アルテミス": "Magic Bow Artemis",
    "魔斧ギガンテス": "Magic Axe Gigantes",
    "魔杖アゾット": "Magic Staff Azoth",
    "魔槌ミョルニル": "Magic Hammer Mjolnir",
    "魔槍ゲイボルグ": "Magic Spear Gae Bolg",
    "魔法の金属で作られた太刀。": "A katana made of magical metal.",
    "魔法の金属ミスリルで作られたナイフ。": "A knife made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた兜。": "A helm made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた小型盾。": "A small shield made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた弓。": "A bow made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた戦槌。": "A war hammer made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた斧。": "An axe made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた杖。": "A staff made of magical metal Mythril.",
    "魔法 of metal Mythrilで作られた盾。": "A shield made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた盾。": "A shield made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた胸当て。": "A breastplate made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた鎧。": "Armor made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた長剣。": "A longsword made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた長槍。": "A spear made of magical metal Mythril.",
    "魔法の金属ミスリルで作られた額飾り。": "A forehead ornament made of magical metal Mythril.",
    "魔法の金属ミスリルの銃身をもつ銃。": "A gun with a barrel made of magical metal Mythril.",
    "魔法回避": "Magic Evasion",
    "魔法防具": "Magic Armor",
    "魔爪ゼファー": "Magic Claw Zephyr",
    "魔王": "Demon King",
    "魔神": "Demon God",
    "魔道士の杖": "Mage Staff",
    "魔銃エーテルブラスト": "Magic Gun Ether Blast",
    "麻痺": "Paralysis",
    "黒色火薬を用いたリボルバー式拳銃。": "A revolver pistol using black powder.",
    "防具": "Armor",
    "～～全部で３２（２４）～～～": ""
};

function translateString(text) {
    if (!text || typeof text !== 'string') return text;
    let result = text;
    // Sort keys by length desc to replace longest compound words first
    const sortedKeys = Object.keys(jpToEnDictionary).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        if (result.includes(key)) {
            result = result.split(key).join(jpToEnDictionary[key]);
        }
    }
    return result;
}


// Map element IDs to icon indices
// Icon indices based on actual icons used in the game data
// Derived from analyzing skills, states, and items that use each element
const elementIconMap = {
    1: 116, // Physical - Common physical skill icon
    2: 120, // Absorption - Used by absorption skills
    3: 96,  // Fire - Used by fire skills (Flame Breath, Firebomb)
    4: 97,  // Ice - Used by ice skills (Blizzard Breath)
    5: 98,  // Lightning - Used by lightning skills (Blitz)
    6: 99, // Water - Same as Wave skill
    8: 22,  // Sleep Bonus - Used by sleep states
    9: 102, // Light - Used by light skills (Soul Light)
    10: 103, // Dark - Used by dark skills
    11: 573, // Bleed x2 - Used by bleed states
    12: 96,  // Helbreath - Same as Fire
    13: 285, // Beast Bonus - Same as Beasthunter Saw
    14: 641, // Jabberwock Bonus - Same as Vorpal Sword
    15: 21,  // Stun x2 - Used by stun states
    16: 24,  // Vulnerable Bonus - Used by vulnerable states (Break Vulnerable)
    17: 8,   // Fall - Used by fall-related states (Hard Break Vulnerable)
    18: 18,  // Poison Bonus - Used by poison states
    19: 814  // Rapier Bonus - Same as Lunge skill
};

// NOTE: Element translations don't need source verification
// Translations are interpretive and don't require source documentation like factual mappings do

// Weapon type translations
const weaponTypeTranslations = {
    "斧": "Axe",
    "爪": "Claw",
    "槍": "Spear",
    "剣": "Sword",
    "刀": "Blade",
    "弓": "Bow",
    "短剣": "Dagger",
    "槌": "Hammer",
    "杖": "Staff",
    "銃": "Gun"
};

// Armor type translations
const armorTypeTranslations = {
    "一般防具": "General Armor",
    "魔法防具": "Magic Armor",
    "軽装防具": "Light Armor",
    "重装防具": "Heavy Armor",
    "小型盾": "Small Shield",
    "大型盾": "Large Shield"
};

// Create mapping tables variables
let elements, weaponTypes, armorTypes, equipTypes, skillTypes;
let idResolvers;

// Scope type descriptions
// NOTE: Only scope types with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const scopeTypes = {
    // From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html)
    0: "None",
    1: "One Enemy",
    2: "All Enemies",
    3: "One Random Enemy",
    4: "Two Random Enemies",
    5: "Three Random Enemies",
    6: "Four Random Enemies",
    7: "One Ally",
    8: "All Allies",
    9: "One Ally (Dead)",
    10: "All Allies (Dead)",
    11: "The User"
};

// Source registry for scope types
const scopeTypeSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'None')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'One Enemy')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'All Enemies')" },
    3: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'One Random Enemy')" },
    4: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'Two Random Enemies')" },
    5: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'Three Random Enemies')" },
    6: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'Four Random Enemies')" },
    7: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'One Ally')" },
    8: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'All Allies')" },
    9: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'One Ally (Dead)')" },
    10: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'All Allies (Dead)')" },
    11: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - scope attribute: 'The User')" }
};

// Hit type descriptions
// NOTE: Only hit types with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const hitTypes = {
    // From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html)
    0: "Certain hit",
    1: "Physical attack",
    2: "Magical attack"
};

// Source registry for hit types
const hitTypeSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - hit_type attribute: 'Certain hit')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - hit_type attribute: 'Physical attack')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - hit_type attribute: 'Magical attack')" }
};

// Occasion types
// NOTE: Only occasion types with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const occasionTypes = {
    // From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html)
    0: "Always",
    1: "Only in battle",
    2: "Only from the menu",
    3: "Never"
};

// Source registry for occasion types
const occasionTypeSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - occasion attribute: 'Always')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - occasion attribute: 'Only in battle')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - occasion attribute: 'Only from the menu')" },
    3: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem.html - occasion attribute: 'Never')" }
};

// Damage types
// NOTE: Only damage types with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const damageTypes = {
    // From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html)
    0: "None",
    1: "HP damage",
    2: "MP damage",
    3: "HP recovery",
    4: "MP recovery",
    5: "HP drain",
    6: "MP drain"
};

// Source registry for damage types
const damageTypeSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'None')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'HP damage')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'MP damage')" },
    3: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'HP recovery')" },
    4: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'MP recovery')" },
    5: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'HP drain')" },
    6: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_usableitem_damage.html - type attribute: 'MP drain')" }
};

// Effect code descriptions
// NOTE: Code 13 (Gain TP) has been removed - DO NOT add it back
// NOTE: Only effect codes with documented sources should be included here.
// Codes without sources will automatically show as "Unknown Effect" via fallback logic.
const effectCodes = {
    // From RPG Maker VX Ace official documentation (3420_db_effect.html)
    11: "Recover HP",
    12: "Recover MP",
    21: "Add State",
    22: "Remove State",
    31: "Add Buff",
    32: "Add Debuff",
    33: "Remove Buff",
    34: "Remove Debuff",
    41: "Special Effect",
    42: "Raise Parameter",
    43: "Learn Skill",
    44: "Common Event"
};

// Source registry for effect codes
const effectCodeSources = {
    11: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Recovery Tab: 'Recover HP')" },
    12: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Recovery Tab: 'Recover MP')" },
    21: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - State Tab: 'Add State')" },
    22: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - State Tab: 'Remove State')" },
    31: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Parameters Tab: 'Add Buff')" },
    32: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Parameters Tab: 'Add Debuff')" },
    33: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Parameters Tab: 'Remove Buff')" },
    34: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Parameters Tab: 'Remove Debuff')" },
    41: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Other Tab: 'Special Effect')" },
    42: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Other Tab: 'Raise Parameter')" },
    43: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Other Tab: 'Learn Skill')" },
    44: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (3420_db_effect.html - Other Tab: 'Common Event')" }
};

const specialEffectDescriptions = {
    0: "Escape"
};

// ============================================================================
// SOURCE REGISTRY - All mappings must have documented sources
// ============================================================================
// ⚠️ CRITICAL: INFERRED DATA IS FORBIDDEN ⚠️
// 
// DO NOT create mappings based on:
// - Pattern analysis (e.g., "code 21 must be Parameter because 22 is Ex-Parameter")
// - Logical inference (e.g., "this must be X because it makes sense")
// - Assumptions (e.g., "this is probably Y")
// - Data file analysis without direct evidence
// - "Logical extension" or "pattern matching"
//
// ALL mappings MUST have direct, documented evidence from:
// - "system.json" - Direct from System.json file
// - "editor-screenshot" - From editor screenshots (specify which screenshot)
// - "rpg-maker-docs" - From RPG Maker VX Ace official documentation
// - "rgss-script-analysis" - From community analysis of RGSS3 core scripts (code evidence only)
//
// If you cannot find direct evidence, use:
// - "none" - No source documented (will be flagged by detection system)
// - The mapping will be displayed as "Unknown" until proper source is found
//
// ⚠️ FORBIDDEN: Any mapping with "inferred", "assumed", "logical extension", 
// "pattern-based", or similar language in the evidence field.
// ============================================================================

// Parameter names for buffs/debuffs (Standard Parameters 0-7)
const parameterNames = [
    "Max HP",
    "Max MP",
    "Attack",
    "Defense",
    "Magic Attack",
    "Magic Defense",
    "Agility",
    "Luck"
];

// Source registry for parameter names (0-7)
const parameterNameSources = {
    0: { source: "system.json", evidence: "terms.params[0] in System.json" },
    1: { source: "system.json", evidence: "terms.params[1] in System.json" },
    2: { source: "system.json", evidence: "terms.params[2] in System.json" },
    3: { source: "system.json", evidence: "terms.params[3] in System.json" },
    4: { source: "system.json", evidence: "terms.params[4] in System.json" },
    5: { source: "system.json", evidence: "terms.params[5] in System.json" },
    6: { source: "system.json", evidence: "terms.params[6] in System.json" },
    7: { source: "system.json", evidence: "terms.params[7] in System.json" }
};

// Additional parameter names referenced by buffs/debuffs outside the standard 0-7 range
// SOURCE: editor-screenshot (200552.png) – Parameter tab shows EXP/Drain related entries
const buffParameterFallbacks = {
    16: "EXP Gain",
    27: "EXP Gain Rate",
    35: "HP Drain Rate",
    39: "MP Drain Rate"
};

function getBuffParameterName(parameterId) {
    if (parameterId === undefined || parameterId === null) {
        return `Parameter ${parameterId ?? '?'}`;
    }
    return parameterNames[parameterId] || buffParameterFallbacks[parameterId] || `Parameter ${parameterId}`;
}

function getTurnInfo(value) {
    const turns = Math.round(value ?? 0);
    const turnLabel = turns === 1 ? 'turn' : 'turns';
    return { turns, label: `${turns} ${turnLabel}` };
}

// Restriction types (for states)
// NOTE: Only restriction types with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const restrictionTypes = {
    // From RPG Maker VX Ace official documentation (gc_rpg_state.html)
    0: "None",
    1: "Attack enemy",
    2: "Attack enemy or ally",
    3: "Attack ally",
    4: "Cannot act"
};

// Source registry for restriction types
const restrictionTypeSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - restriction attribute: 'None')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - restriction attribute: 'Attack enemy')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - restriction attribute: 'Attack enemy or ally')" },
    3: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - restriction attribute: 'Attack ally')" },
    4: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - restriction attribute: 'Cannot act')" }
};

// Auto removal timing (for states)
// NOTE: Only auto removal timings with documented sources should be included here.
// Types without sources will automatically show as "Unknown" via fallback logic.
const autoRemovalTimings = {
    // From RPG Maker VX Ace official documentation (gc_rpg_state.html)
    0: "None",
    1: "At end of action",
    2: "At end of turn"
};

// Source registry for auto removal timings
const autoRemovalTimingSources = {
    0: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - auto_removal_timing attribute: 'None')" },
    1: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - auto_removal_timing attribute: 'At end of action')" },
    2: { source: "rpg-maker-docs", evidence: "From RPG Maker VX Ace official documentation (gc_rpg_state.html - auto_removal_timing attribute: 'At end of turn')" }
};

// Trait codes for states
// NOTE: Code 13 (TP Regeneration) and 47 (TP Charge Rate) have been removed - DO NOT add them back
// NOTE: Only trait codes with documented sources should be included here.
// Codes without sources will automatically show as "Unknown Trait" via fallback logic.
const stateTraitCodes = {
    // Rate Tab (11-14)
    11: "Element Rate",
    12: "Debuff Rate",
    13: "State Rate",
    14: "State Resist",
    // Param Tab (21-23)
    21: "Parameter",
    22: "Ex-Parameter",
    23: "Sp-Parameter",
    // Attack Tab (31-34)
    31: "Attack Element",
    32: "Attack State",
    33: "Attack Speed",
    34: "Attack Times+",
    // Skill Tab (41-44)
    41: "Add Skill Type",
    42: "Seal Skill Type",
    43: "Add Skill",
    44: "Seal Skill",
    // Equip Tab (51-55)
    51: "Equip Weapon Type",
    52: "Equip Armor Type",
    53: "Fix Equip",
    54: "Seal Equip",
    55: "Slot Type",
    // Other Tab (61-64)
    61: "Action Times+",
    62: "Special Flag",
    63: "Collapse Effect",
    64: "Party Ability"
};

// Source registry for trait codes
// ⚠️ CRITICAL: NO INFERRED DATA ALLOWED ⚠️
// All mappings here MUST have direct evidence (code examples, official docs, screenshots)
// DO NOT use "logical extension", "pattern matching", "assumed", or "inferred" language
// Based on community-sourced RGSS3 script analysis (Gemini's RPG Maker VX Ace Code Documentation)
// and official RPG Maker VX Ace documentation
const traitCodeSources = {
    // Rate Tab (11-14)
    11: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Rate Tab: Element Rate" },
    12: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Rate Tab: Debuff Rate" },
    13: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Rate Tab: State Rate" },
    14: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Rate Tab: State Resist" },
    // Param Tab (21-23)
    21: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Code 21 confirmed by Game_BattlerBase.param_rate() method: features_with_id(21, param_id)" },
    22: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Code 22 confirmed by Game_BattlerBase.ex_param_plus() method: features_with_id(22, ex_param_id). Note: Official docs show Feature.new(22, ...) examples but code analysis confirms Ex-Parameter usage" },
    23: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Param Tab: Sp-Parameter. Official docs show Feature.new(23, 0, 1) example confirming code 23 exists" },
    // Attack Tab (31-34)
    31: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Attack Tab: Attack Element. Official docs show Feature.new(31, 1, 0) examples" },
    32: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Attack Tab: Attack State" },
    33: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Attack Tab: Attack Speed" },
    34: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Attack Tab: Attack Times+" },
    // Skill Tab (41-44)
    41: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Skill Tab: Add Skill Type. Official docs show Feature.new(41, 1) example" },
    42: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Skill Tab: Seal Skill Type" },
    43: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Skill Tab: Add Skill" },
    44: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Skill Tab: Seal Skill" },
    // Equip Tab (51-55)
    51: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Equip Tab: Equip Weapon Type. Official docs show Feature.new(51, 1) example" },
    52: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Equip Tab: Equip Armor Type. Official docs show Feature.new(52, 1) example" },
    53: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Equip Tab: Fix Equip" },
    54: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Equip Tab: Seal Equip" },
    55: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Equip Tab: Slot Type" },
    // Other Tab (61-64)
    61: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Other Tab: Action Times+" },
    62: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Other Tab: Special Flag" },
    63: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Other Tab: Collapse Effect" },
    64: { source: "rgss-script-analysis", evidence: "From community-sourced RGSS3 script analysis - Other Tab: Party Ability" }
};

// Japanese to English translations for common note patterns
const translations = {
    ...elementTranslations,
    ...commonEventTranslations,
    ...weaponTypeTranslations,
    ...armorTypeTranslations,
    // RPG Maker parameters and common terms
    "戦闘不能": "Incapacitated",
    "沈黙": "Silence",
    "暗闇": "Blindness",
    "麻痺": "Paralysis",
    "スタン": "Stun",
    "睡眠": "Sleep",
    "混乱": "Confusion",
    "水": "Water",
    "氷結": "Freeze",
    "神聖": "Holy",
    "出血": "Bleeding",
    "燃焼": "Burning",
    "帰還の手鏡": "Return Mirror",
    "ステ": "Stats",
    "自動蘇生": "Auto-Revive",
    "自動蘇生破損": "Auto-Revive Break",
    "風俗": "Brothel",
    "売春": "Prostitution",
    
    // Locations
    "ゴーテルの塔": "Gothel's Tower",
    "ポセイドンホテル": "Poseidon Hotel",
    "ホテルポセイドン": "Poseidon Hotel",
    "ヘルサ砂漠": "Helsa Desert",
    "白雪城": "Snow White Castle",
    "ロストエンパイア": "Lost Empire",
    "淫腐街": "Slums",
    "旧淫腐街": "Old Slums",
    "旧淫腐町": "Old Slums",
    "旧淫腐": "Old Slums",
    "ベヒモス牧場": "Behemoth Ranch",
    "下水道入り口": "Sewer Entrance",
    "捨てられの森": "Abandoned Forest",
    "ドロシー家": "Dorothy's House",
    "聖森": "Sacred Forest",
    "骸骨迷宮": "Skeleton Labyrinth",
    "大聖堂": "Cathedral",
    "サバトの森庭": "Sabbat Forest Garden",
    "秘密の花園": "Secret Garden",
    "捨てられ": "Abandoned",
    "穢れ沼": "Defiled Swamp",
    "白雪の庭": "Snow White's Garden",
    "サバト": "Sabbat",
    "ラスダン": "Final Dungeon",
    
    // Characters/Items/Events
    "ドロシー": "Dorothy",
    "エリクシール": "Elixir",
    "グースお礼": "Goose Reward",
    "セト": "Seth",
    "呪術師セト": "Sorcerer Seth",
    "カタリナ": "Katarina",
    "守護のカメレオン": "Chameleon of Protection",
    "アイバーン": "Ivarn",
    "ヤーコプ": "Jacob",
    "紅ずきんの母親": "Red Riding Hood's Mother",
    
    // Messages/Combat/Mechanics
    "死を悟る。": "Accepts death.",
    "終点": "Terminus",
    "仲間になる。": "Joins the party.",
    "仲間になる": "Joins the party.",
    "凍解状態になる。": "Becomes unfrozen.",
    "凍解状態になる": "Becomes unfrozen.",
    "カルマが１５で敵対、魔獣化する。": "Becomes hostile and transforms at 15 Karma.",
    "紅ずきんが仲間になると出ていく。": "Leaves once Red Riding Hood joins.",
    "霧に飲まれて魔獣化。": "Consumed by fog and transforms.",
    "二回目": "2nd encounter",
    "2回目": "2nd encounter",
    "じゃんけん。": "Rock-paper-scissors.",
    "回復逆転。": "Recovery Reversal.",
    "この形態に、攻撃すると反撃される。": "Attacking this form triggers a counterattack.",
    "人魚姫の空間では召還できない。": "Cannot be summoned in Little Mermaid's space.",
    "イベント": "Event",
    "試練": "Trial",
    
    // Weapons/Armor names and tags
    "鎧を来た猫": "Cat Wearing Armor",
    "魔女の家": "Witch's House",
    "赤ずきんの家": "Red Riding Hood's House",
    "鉄のハンス": "Iron Hans",
    "攻撃ID変更": "Change Attack ID",
    "オーエンティウス": "Oentius",
    "ぺろぺろ": "Lick Lick",
    "ヘルカイザー": "Hell Kaiser",
    "名も無きデーモン": "Nameless Demon",
    
    // Notes location mapping and other terms
    "場所：プロローグ、淫腐街": "Location: Prologue, Slums",
    "プロローグ": "Prologue",
    "淫腐街": "Slums",
    "淫腐町": "Slums",
    "淫腐": "Slums",
    "捨てられ森": "Abandoned Forest",
    "捨てられの森　エリザベートイベント": "Abandoned Forest, Elizabeth Event",
    "アトランティカ": "Atlantica",
    "歌う骨": "Singing Bone",
    "腐海": "Rotten Sea",
    "暗黒 of Limestone Cave": "Dark Limestone Cave", // For safety
    "暗黒の鍾乳洞": "Dark Limestone Cave",
    "カラミール": "Calamir",
    "バフォ": "Bapho",
    "ピラミッド頂上": "Pyramid Peak",
    "愚かな王子": "Foolish Prince",
    "水着イベント全て終わる": "All swimsuit events completed",
    "ロストエンパイアリィフ": "Lost Empire Leaf",
    "これを持っていると個別ＥＤがＢＡＤＥＮＤになる。": "Possessing this leads to the BAD END for individual endings.",
    "心折れた勇者": "Broken-Hearted Hero",
    "マリアンナ": "Marianna",
    "祈り主": "Prayer",
    "柵の仲で捕まってる。触れ合い可能": "Captured inside the fence. Interaction possible.",
    "バトル可能": "Battle possible",
    "ヒロイン全員が可愛いと言う": "All heroines say cute",
    "アイバーン砦": "Fort Ivarn",
    "透明状態": "Invisible State",
    
    // Specific text translations
    "暴走した狼。": "A wolf that went berserk.",
    "滅びた王国に伝わる剣.行動回数追加+20%": "A sword handed down in a ruined kingdom. Extra Action +20%",

    // System messages
    "スキル１番は［攻撃］コマンドを選択したときに使用されます。": "Skill #1 is used when the [Attack] command is selected.",
    "スキル２番は［防御］コマンドを選択したときに使用されます。": "Skill #2 is used when the [Guard] command is selected.",
    
    // Battle mechanics
    "ターン消費無し": "Does not consume a turn",
    "保存禁止": "Cannot be saved",
    "合成設定": "Synthesis setting",
    "ステルス": "Stealth",
    "戦闘終了後ステート解除": "State removed after battle",
    "戦闘中装備変更": "Can change equipment during battle",
    "戦闘中装備変更禁止": "Cannot change equipment during battle",
    "限界変動": "Stat limit change",
    "レベル限界増加": "Level limit increase",
    "クールタイム": "Cooldown",
    "防御状態無視率": "Ignores defense",
    "ダメージ率貫通": "Damage penetration",
    "変換攻撃判定": "HP conversion attack",
    "HP変換攻撃": "HP drain",
    "使用後追加行動": "Additional action after use",
    "行動後遅延発動": "Delayed trigger after action",
    "遅延発動": "Delayed trigger",
    "ステート変化": "State change",
    "使用者効果": "User effect",
    "反撃可能": "Can counter",
    "運無視ステート付与": "Ignores luck for state application",
    "運無視弱体付与": "Ignores luck for debuff application",
    "消費最大ＨＰ": "Consumes max HP",
    
    // Souls and items
    "少女の悪夢": "Girl's Nightmare",
    "学長のソウル": "Headmaster's Soul",
    "帝のソウル": "Emperor's Soul",
    "己惚れビーストのソウル": "Soul of the Conceited Beast",
    "バンダースナッチ": "Bandersnatch",
    "短銃": "Pistol",
    "アリスを受け入れて": "Accept Alice",
    
    // Notes
    "注意！スキル名前のため弄らない": "Warning! Do not modify skill name",
    
    // State notes - will resolve state name dynamically
    "ステート１番はＨＰが０になったときに自動的に付加されます。": "Automatically applied when HP becomes 0.",
    "[全回復無効ステート]": "[Full Recovery Disabled State]",
    "全回復無効ステート": "Full Recovery Disabled State",
    "何もしないステート": "Do nothing state",
    
    // Additional patterns
    "武器用": "Weapon-specific",
    "HP回復無効": "HP recovery disabled",
    "HP回復反転": "HP recovery reversed",
    "物理絶対命中": "Physical attacks always hit",
    "魔法絶対命中": "Magic attacks always hit",
    "アイテム封印": "Items sealed",
    "スキル無効": "Skill disabled",
    "全回避時スキル": "On full evasion: Casts skill",
    "強制自然解除時ステート": "When naturally removed: Applies state",
    "バンスナ特攻": "Bandersnatch bonus damage",
    "反撃スキル": "Counter skill",
    "攻撃ID変更": "Changes attack to",
    "初期武器": "Initial weapon",
    "神殿騎士": "Temple Knight",
    "戦士": "Warrior",
    "魔術師": "Mage",
    "聖職者": "Cleric",
    "戦闘前ステート付与": "State applied before battle",
    "場所": "Location",
    "混沌": "Chaos",
    
    // Location names
    "公爵館": "Duchess's Mansion",
    "フリッセル": "Frisell",
    "ラドウィッジ": "Radowitz",
    "屠殺場": "Slaughterhouse",
    "病みたる時計塔": "Sick Clock Tower",
    "心臓の庭園": "Garden of Hearts",
    "無限食": "Infinite Food",
    "帽子屋": "Hatter's House",
    "ウィンターベル": "Winterbell",
    "胞子の森": "Spore Forest",
    "憂さ晴らしソウル": "Vent Souls",
    "リポン": "Ribbon",
    "フランクリンボルヴォルト": "Franklin Boltvolt",
    "ウミガメレストラン": "Sea Turtle Restaurant",
    "カキお使い": "Oyster Messenger",
    "イグゾー": "Igzo",
    "クイーン・ランド": "Queen's Land",
    "深海": "Deep Sea",
    "ジャックのソウル": "Jack's Soul",
    "キャプテン・キッド": "Captain Kidd",
    "エレバス号": "Erebus",
    "船の墓場": "Ship Graveyard",
    "ビリングズゲート": "Billingsgate",
    "首切り案内所": "Executioner's Office",
    "酒場": "Tavern",
    "キャロル川": "Carroll River",
    "魔女の家の残骸": "Witch's House Ruins",
    "亡者コック": "Undead Cook",
    "一角獣の森": "Unicorn Forest",
    "獅子の砦": "Lion's Fortress",
    "雪原": "Snowfield",
    "白の城下": "White Castle Town",
    "白の城下町": "White Castle Town",
    "冬鐘の風のソウル": "Winter Bell Wind's Soul",
    "狂気山脈": "Madness Mountain Range",
    
    // Character/Enemy names
    "グール　ドロップ": "Dropped by Ghoul",
    "ドロップ　紳士": "Dropped by Gentleman",
    "マリー・ハドソンイベント　死体": "Mary Hudson event corpse",
    "ソニー・ビーン": "Sonny Bean",
    "リポン　ミミック": "Ribbon Mimic",
    "無限食　ミミック": "Infinite Food Mimic",
    "アーチボルド": "Archibald",
    "フレデリック": "Frederick",
    "逃亡騎士ジム": "Fleeing Knight Jim",
    "悪夢霊　アメリア": "Nightmare Spirit Amelia",
    "クリスティ": "Christie",
    "ハロルド": "Harold",
    "ピエロ": "Pierrot",
    "スウィーニートッド": "Sweeney Todd",
    "パンプキン・オー": "Pumpkin O",
    "ブージャム": "Boojam",
    "ブッチャーのソウル": "Butcher's Soul",
    "バイロン": "Byron",
    "巨人の家のソウル": "Giant's House Soul",
    "ハノーヴァー": "Hanover",
    "ハートの騎士のソウル": "Heart Knight's Soul",
    "スペードの騎士のソウル": "Spade Knight's Soul",
    "クラブの騎士のソウル": "Club Knight's Soul",
    "童話コンプリート": "Fairy Tale Complete",
    "クティ": "Kuti",
    "黒髭": "Blackbeard",
    "カーナッキ": "Carnacki",
    "リンダメア": "Lindamear",
    "メイベル": "Mabel",
    "ランジェリーナ": "Lingerina",
    "麻袋女": "Sack Woman",
    "ジキルとハイド": "Jekyll and Hyde",
    "ビル": "Bill",
    "時計塔": "Clock Tower",
    "ラドウィッジ上層": "Radowitz Upper Level",
    "ラドウィッジ街　上層": "Radowitz Street Upper Level",
    
    // More character/enemy names
    "イーディス": "Edith",
    "イシュタムの天使": "Ishtam's Angel",
    "ウェインライト": "Wayne Wright",
    "ウサギの国": "Rabbit Country",
    "キャンディー": "Candy",
    "クリミア看護墓地": "Crimia Nursing Cemetery",
    "チェシャ贈り物": "Cheshire Gift",
    "ブラウンリッグ": "Brownrigg",
    "ブラックウェル　魔獣": "Blackwell Demon Beast",
    "ヘイグ": "Hague",
    "ぺろぺろちょうだい": "Lick Lick Please",
    "ぺろぺろバード": "Lick Lick Bird",
    "仲間出現": "Companion appears",
    "公爵館　ミミック": "Duchess's Mansion Mimic",
    "図書室の夢": "Library Dream",
    "死体盗みヘア": "Corpse Thief Hair",
    "輝星のビーストソウル": "Shining Star Beast's Soul",
    "保存禁止": "Save disabled",
    "名無しの森": "Nameless Forest",
    
    // Battle mechanics and descriptions
    "3人組で登場する": "Appears in groups of 3",
    "各地": "Various locations",
    "地響きとともに現れる": "Appears with ground shaking",
    "孕み水母": "Pregnant Jellyfish",
    "攻撃するとステート紅（素早さ900％": "When attacked, applies Red state (speed 900%)",
    "最初から眠っている": "Sleeping from the start",
    "最終形態": "Final form",
    "深度０": "Depth 0",
    "深度１": "Depth 1",
    "深度２": "Depth 2",
    "深度３": "Depth 3",
    "深度４": "Depth 4",
    "深度５": "Depth 5",
    "片方死ぬとＨＰ１５％で回復": "When one dies, recovers 15% HP",
    "突進してくる": "Charges forward",
    "第一形態": "First form",
    "第二形態": "Second form",
    "第三形態": "Third form",
    "第四形態": "Fourth form",
    "自爆を繰り返すので数ターン耐えれば勝ち": "Repeatedly self-destructs, survive a few turns to win",
    "裏ルート": "Secret route",
    "ジャブジャブ": "Jab Jab",
    
    // More character/event names and items
    "ヴォーパルソード": "Vorpal Sword",
    "エリザベートのソウル": "Elisabeth's Soul",
    "オールカース": "All Curse",
    "オールブレス": "All Breath",
    "キャンディー交換": "Candy exchange",
    "クラブ指輪": "Club Ring",
    "ゲルダ": "Gerda",
    "サティロスドロップ": "Dropped by Satyros",
    "スペード指輪": "Spade Ring",
    "ソウルの太矢連射": "Soul's Heavy Arrow Rapid Fire",
    "トカゲのビル　誓約lv1": "Bill's Lizard Covenant Lv1",
    "ドジソン橋": "Dodgson Bridge",
    "とびっこ　おもちゃのカエル": "Jumping Toy Frog",
    "とびっこ　ノミ": "Jumping Flea",
    "とびっこ　バッタ": "Jumping Grasshopper",
    "トリニクン": "Trinicon",
    "ハート指輪": "Heart Ring",
    "ブッチャー指輪": "Butcher Ring",
    "ベルマンのソウル": "Bellman's Soul",
    "ぺろぺろちょうだい！でのちいさなメダル的立場": "Lick Lick Please! Small Medal position",
    "ミランダからもらう": "Received from Miranda",
    "ヤマアラシの盾": "Porcupine Shield",
    "ラドウィッジ市街": "Radowitz City",
    "ラドウィッジ街": "Radowitz Street",
    "ラドウィッジ街上層": "Radowitz Street Upper Level",
    "リデル墓地　井戸": "Liddell Cemetery Well",
    "兎騎士ヴァーナイ": "Rabbit Knight Vernai",
    "公爵夫人": "Duchess",
    "切れ端を３つ集める": "Collect 3 fragments",
    "古い羊": "Old Sheep",
    "天の指輪": "Heaven Ring",
    "奴隷": "Slave",
    "学長": "Headmaster",
    
    // Battle mechanics
    "１回目": "First time",
    "２回目": "Second time",
    "３回目/殺害時": "Third time/when killed",
    "＝童話・童謡・伝話＝＝＝＝": "Fairy Tales, Nursery Rhymes, Legends",
    
    // More locations and items
    "ラドウィッジ市街": "Radowitz City",
    "リデル墓地　井戸": "Liddell Cemetery Well",
    "深度９": "Depth 9",
    "看護墓地": "Nursing Cemetery",
    "対象不可": "Cannot target",
    "小鳥を殺害": "Kill the bird",
    "岩の身体": "Rock body",
    "帝": "Emperor",
    "幽火": "Phantom Fire",
    "死灰": "Dead Ash",
    "殺人鬼の銃": "Murderer's Gun",
    "王の号令": "King's Command",
    "神殿の異形": "Temple Aberration",
    "紅ずきんイベント": "Little Red Riding Hood event",
    
    // Enemy/item descriptions
    "逃げ出す": "Runs away",
    "選んだアリスによって変化": "Changes based on chosen Alice",
    "魚市場": "Fish Market",
    "近付くまで見えない": "Invisible until approached",
    
    // More items and descriptions
    "老騎士ウィリアム": "Old Knight William",
    "茨姫のＨＰが減ると増えていく": "Ashibime's HP increases as it decreases",
    "荒れ果てた娼館": "Ruined Brothel",
    "鉄の加護の指輪": "Iron Protection Ring",
    "雪崩れ森": "Avalanche Forest",
    "魔書大暴れ": "Magic Book Rampage",
    "魔法石の指輪": "Magic Stone Ring",
    "黒ウサギの指輪": "Black Rabbit Ring",
    "カボチャの拠点": "Pumpkin Base",
    "黒髭の背後に存在": "Exists behind Blackbeard",
    "愛の喪失": "Loss of Love",
    "負けると死desh　倒すと討取": "Death on defeat, execution on defeat",
    "おぞましいヒンドリー": "Horrible Hindley",
    "乳母たちのソウル": "Nurses' Souls",
    "神魚のソウル": "Divine Fish Soul",
    "ロルド": "Lord",
    "白の城下街": "White Castle Town Street",
    "勢い余って転ぶ": "Stumbles from momentum",
    "オックスフォード": "Oxford",
    "プリケット誓約": "Pricket Covenant",
    "両方同時に殺さないと延々と復活する": "If not killed simultaneously, endlessly revives",
    "下水道": "Sewer",
    "攻撃できない。大砲を撃ってくる": "Cannot attack. Fires cannons",
    "黒髭を倒すと消滅": "Disappears when Blackbeard is defeated",
    "城下街": "Castle Town Street",
    "白の城": "White Castle",
    "深度１　１体ずつ": "Depth 1: One at a time",
    "深度２　全員相手": "Depth 2: All opponents",
    "大鷲のソウル": "Giant Eagle Soul",
    "妊婦のソウル": "Pregnant Woman Soul",
    "ジャブジャブ落": "Jab Jab Drop",
    "分身": "Clone",
    "混沌ダンジョン": "Chaos Dungeon",
    ...jpToEnDictionary
};

// Normalize translations keys by converting Japanese punctuation (keeping full-width spaces)
for (const key of Object.keys(translations)) {
    const normalizedKey = convertJapanesePunctuationKeepSpaces(key);
    if (normalizedKey !== key) {
        translations[normalizedKey] = translations[key];
        delete translations[key];
    }
}

const sortedTranslationKeys = Object.keys(translations).sort((a, b) => b.length - a.length);
const sortedTranslationEntries = Object.entries(translations).sort((a, b) => b[0].length - a[0].length);


// Convert Japanese (full-width) punctuation to ASCII (half-width)
function convertJapanesePunctuation(text) {
    if (!text) return text;
    
    return text
        .replace(/！/g, '!')
        .replace(/？/g, '?')
        .replace(/～/g, '~')
        .replace(/、/g, ',')
        .replace(/。/g, '.')
        .replace(/（/g, '(')
        .replace(/）/g, ')')
        .replace(/「/g, '"')
        .replace(/」/g, '"')
        .replace(/『/g, '"')
        .replace(/』/g, '"')
        .replace(/【/g, '[')
        .replace(/】/g, ']')
        .replace(/〜/g, '~')
        .replace(/　/g, ' '); // Full-width space to regular space
}

// Convert Japanese (full-width) punctuation to ASCII (half-width) but keep full-width spaces
function convertJapanesePunctuationKeepSpaces(text) {
    if (!text) return text;
    
    return text
        .replace(/！/g, '!')
        .replace(/？/g, '?')
        .replace(/～/g, '~')
        .replace(/、/g, ',')
        .replace(/。/g, '.')
        .replace(/（/g, '(')
        .replace(/）/g, ')')
        .replace(/「/g, '"')
        .replace(/」/g, '"')
        .replace(/『/g, '"')
        .replace(/』/g, '"')
        .replace(/【/g, '[')
        .replace(/】/g, ']')
        .replace(/〜/g, '~');
}

// Simple translation function for strings (names, descriptions) using the translations object
function translateSimpleString(text) {
    if (!text || !containsJapanese(text)) return text;
    
    let result = convertJapanesePunctuation(text.trim());
    result = result.replace(/[０-９]/g, digit => String.fromCharCode(digit.charCodeAt(0) - '０'.charCodeAt(0) + '0'.charCodeAt(0)));
    
    // First apply dictionary translations
    let previousResult;
    let passes = 0;
    
    do {
        previousResult = result;
        for (const jpn of sortedTranslationKeys) {
            if (!jpn) continue;
            if (result.includes(jpn)) {
                const eng = translations[jpn];
                result = result.split(jpn).join(eng);
            }
        }
        passes++;
    } while (result !== previousResult && passes < 3);
    
    // Then apply pattern-based rules
    result = result.replace(/<レベル限界増加:(\d+)>/g, '<Level Cap Increase:$1>');
    result = result.replace(/レベル限界増加/g, 'Level Cap Increase');
    result = result.replace(/<限界変動:(\d+),(\d+)>/g, '<Limit Modifier:$1,$2>');
    result = result.replace(/限界変動/g, 'Limit Modifier');
    result = result.replace(/==マップフォグ(.*)==/g, '==Map Fog$1==');
    result = result.replace(/マップフォグ/g, 'Map Fog');
    result = result.replace(/<色調\s*(.*?)>/g, '<Color Tone $1>');
    result = result.replace(/色調/g, 'Color Tone');
    result = result.replace(/<天候\s*(.*?)>/g, '<Weather $1>');
    result = result.replace(/天候/g, 'Weather');
    result = result.replace(/Event通過/g, 'Event Pass');
    
    result = result.replace(/誓約Lv(\d+)/g, 'Covenant Lv$1');
    result = result.replace(/深度(\d+)/g, 'Depth $1');
    result = result.replace(/アクター(\d+|１|２|３|４|５|６|７|８|９|１０)/g, (match, p1) => {
        const numMap = { '１': 1, '２': 2, '３': 3, '４': 4, '５': 5, '６': 6, '７': 7, '８': 8, '９': 9, '１０': 10 };
        const num = numMap[p1] || p1;
        return `Actor ${num}`;
    });
    result = result.replace(/＋(\d+)~(\d+)に(欠片|大欠片|塊|原盤)(\d+)個/g, (match, min, max, type, count) => {
        const typeMap = { '欠片': 'Shards', '大欠片': 'Large Shards', '塊': 'Chunks', '原盤': 'Slabs' };
        const engType = typeMap[type] || type;
        const singularType = engType.endsWith('s') ? engType.slice(0, -1) : engType;
        const displayType = parseInt(count) === 1 ? singularType : engType;
        return `+${min}~${max}: ${count} ${displayType}`;
    });
    result = result.replace(/＋(\d+)に(欠片|大欠片|塊|原盤)(d+)個/g, (match, lvl, type, count) => {
        const typeMap = { '欠片': 'Shards', '大欠片': 'Large Shards', '塊': 'Chunks', '原盤': 'Slabs' };
        const engType = typeMap[type] || type;
        const singularType = engType.endsWith('s') ? engType.slice(0, -1) : engType;
        const displayType = parseInt(count) === 1 ? singularType : engType;
        return `+${lvl}: ${count} ${displayType}`;
    });
    
    // Gasps/breath sound effects with Japanese small tsu
    result = result.replace(/っ♡/g, '!♡');
    result = result.replace(/っ/g, '!');
    
    // Process comma-separated list of items (e.g. Troops list like "Undead*3, Mandrake*2")
    const parts = result.split(',').map(part => {
        let trimmed = part.trim();
        // Check for count suffix (e.g., *3, x2, ×4)
        const countMatch = trimmed.match(/^(.*?)\s*[\*x×]\s*(\d+)$/);
        if (countMatch) {
            let baseName = countMatch[1].trim();
            const count = countMatch[2];
            
            // Translate baseName using dictionary
            let previousBase;
            let passes = 0;
            do {
                previousBase = baseName;
                for (const jpn of sortedTranslationKeys) {
                    if (!jpn) continue;
                    if (baseName.includes(jpn)) {
                        const eng = translations[jpn];
                        baseName = baseName.split(jpn).join(eng);
                    }
                }
                passes++;
            } while (baseName !== previousBase && passes < 3);
            
            return `${baseName} x${count}`;
        }
        
        // No count suffix, just translate whole trimmed part
        let previousTrimmed;
        let passes = 0;
        do {
            previousTrimmed = trimmed;
            for (const jpn of sortedTranslationKeys) {
                if (!jpn) continue;
                if (trimmed.includes(jpn)) {
                    const eng = translations[jpn];
                    trimmed = trimmed.split(jpn).join(eng);
                }
            }
            passes++;
        } while (trimmed !== previousTrimmed && passes < 3);
        return trimmed;
    });
    
    return parts.join(', ').replace(/　/g, ' ');
}

// Detect Japanese characters (Hiragana, Katakana, Kanji)
function containsJapanese(text) {
    if (!text) return false;
    // Match Hiragana (ひらがな): \u3040-\u309F
    // Match Katakana (カタカナ): \u30A0-\u30FF
    // Match Kanji (漢字): \u4E00-\u9FAF
    // Match CJK Extension A: \u3400-\u4DBF
    const japaneseRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF]/;
    return japaneseRegex.test(text);
}

// Comprehensive ID Resolution System
// Creates helper functions to resolve IDs to names for all object types
function createIDResolvers(skillsData, statesData, weaponsData, armorsData, itemsData, enemiesData) {
    return {
        // Resolve skill ID to name
        getSkillName: (id) => {
            if (!skillsData || !id) return null;
            const skill = skillsData.find(s => s && s.id === parseInt(id));
            return skill && skill.name ? translateSimpleString(skill.name) : null;
        },
        
        // Resolve state ID to name
        getStateName: (id) => {
            if (!statesData || !id) return null;
            const state = statesData.find(s => s && s.id === parseInt(id));
            if (!state) return null;
            // If state exists but has no name, return "State #X" as fallback
            const name = state.name && state.name.trim() !== '' ? state.name : `State #${id}`;
            return translateSimpleString(name);
        },
        
        // Resolve weapon ID to name
        getWeaponName: (id) => {
            if (!weaponsData || !id) return null;
            const weapon = weaponsData.find(w => w && w.id === parseInt(id));
            return weapon && weapon.name ? translateSimpleString(weapon.name) : null;
        },
        
        // Resolve armor ID to name
        getArmorName: (id) => {
            if (!armorsData || !id) return null;
            const armor = armorsData.find(a => a && a.id === parseInt(id));
            return armor && armor.name ? translateSimpleString(armor.name) : null;
        },
        
        // Resolve item ID to name
        getItemName: (id) => {
            if (!itemsData || !id) return null;
            const item = itemsData.find(i => i && i.id === parseInt(id));
            return item && item.name ? translateSimpleString(item.name) : null;
        },
        
        // Resolve enemy ID to name
        getEnemyName: (id) => {
            if (!enemiesData || !id) return null;
            const enemy = enemiesData.find(e => e && e.id === parseInt(id));
            return enemy && enemy.name ? translateSimpleString(enemy.name) : null;
        }
    };
}

// Comprehensive function to replace all ID references in text with actual names
// AND mark them as cross-references for linking
// This scans for patterns like "Skill #123", "State #456", "Weapon #789", etc.
// Uses special markers: [[TYPE:ID:NAME]] to mark cross-references
// 
// IMPORTANT: Same-type references are allowed (e.g., Skill A can reference Skill B).
// Only self-references (an entity referencing itself) are skipped.
function resolveIDReferences(text, resolvers, sourceType = null, sourceId = null) {
    if (!text || typeof text !== 'string') return text;
    
    // Protect existing markers from being processed again
    // Replace markers with placeholders, process, then restore
    const markerPlaceholders = [];
    let placeholderIndex = 0;
    
    // Store existing markers and replace with placeholders
    let result = text.replace(/\[\[(SKILL|STATE|WEAPON|ARMOR|ITEM|ENEMY):(\d+):([^\]]+)\]\]/g, (match) => {
        const placeholder = `__MARKER_PLACEHOLDER_${placeholderIndex}__`;
        markerPlaceholders[placeholderIndex] = match;
        placeholderIndex++;
        return placeholder;
    });
    
    // Pattern 1: "Skill #123" or "Skill # 123" (with optional space)
    result = result.replace(/Skill\s*#\s*(\d+)/gi, (match, id) => {
        const name = resolvers.getSkillName(id);
        if (!name) return match;
        
        // RULE: Self-references must be plain text only, NOT cross-reference links
        // If a skill references itself, show just the name (e.g., "Piercing Iron Spear")
        // If a skill references another skill, create a cross-reference link (e.g., "[[SKILL:123:Other Skill]]")
        // This prevents circular navigation and keeps self-references as informational text only
        if (sourceType === 'skill' && Number(sourceId) === Number(id)) {
            return name; // Self-reference: return plain text name only
        }
        
        // Not a self-reference: create cross-reference marker for linking
        return `[[SKILL:${id}:${name}]]`;
    });
    
    // Pattern 2: "State #123" or "State # 123"
    result = result.replace(/State\s*#\s*(\d+)/gi, (match, id) => {
        // Skip if this is a self-reference (same state referencing itself)
        // NOTE: Same-type references are allowed (e.g., State A can reference State B)
        // Ensure both are compared as numbers to handle type mismatches
        if (sourceType === 'state' && Number(sourceId) === Number(id)) return match;
        const name = resolvers.getStateName(id);
        return name ? `[[STATE:${id}:${name}]]` : match;
    });
    
    // Pattern 3: "Weapon #123" or "Weapon # 123"
    result = result.replace(/Weapon\s*#\s*(\d+)/gi, (match, id) => {
        // Skip if this is a self-reference
        // Ensure both are compared as numbers to handle type mismatches
        if (sourceType === 'weapon' && Number(sourceId) === Number(id)) return match;
        const name = resolvers.getWeaponName(id);
        return name ? `[[WEAPON:${id}:${name}]]` : match;
    });
    
    // Pattern 4: "Armor #123" or "Armor # 123"
    result = result.replace(/Armor\s*#\s*(\d+)/gi, (match, id) => {
        // Skip if this is a self-reference
        // Ensure both are compared as numbers to handle type mismatches
        if (sourceType === 'armor' && Number(sourceId) === Number(id)) return match;
        const name = resolvers.getArmorName(id);
        return name ? `[[ARMOR:${id}:${name}]]` : match;
    });
    
    // Pattern 5: "Item #123" or "Item # 123"
    result = result.replace(/Item\s*#\s*(\d+)/gi, (match, id) => {
        // Skip if this is a self-reference
        // Ensure both are compared as numbers to handle type mismatches
        if (sourceType === 'item' && Number(sourceId) === Number(id)) return match;
        const name = resolvers.getItemName(id);
        return name ? `[[ITEM:${id}:${name}]]` : match;
    });
    
    // Pattern 6: "Enemy #123" or "Enemy # 123"
    result = result.replace(/Enemy\s*#\s*(\d+)/gi, (match, id) => {
        // Skip if this is a self-reference
        // Ensure both are compared as numbers to handle type mismatches
        if (sourceType === 'enemy' && Number(sourceId) === Number(id)) return match;
        const name = resolvers.getEnemyName(id);
        return name ? `[[ENEMY:${id}:${name}]]` : match;
    });
    
    // Pattern 7: ID references in quotes or parentheses (e.g., "(#123)" or "[#123]")
    result = result.replace(/[\[\(]\s*#\s*(\d+)\s*[\]\)]/g, (match, id, offset, string) => {
        const idNum = parseInt(id);
        // Try all resolvers to find which type this is
        let name = resolvers.getSkillName(id);
        if (name) {
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            
            // RULE: Self-references must be plain text only, NOT cross-reference links
            // If a skill references itself, show just the name (e.g., "Piercing Iron Spear")
            // If a skill references another skill, create a cross-reference link (e.g., "[[SKILL:123:Other Skill]]")
            // This prevents circular navigation and keeps self-references as informational text only
            if (sourceType === 'skill' && Number(sourceId) === Number(idNum)) {
                return `${open}${name}${close}`; // Self-reference: return plain text name only
            }
            
            // Not a self-reference: create cross-reference marker for linking
            return `${open}[[SKILL:${id}:${name}]]${close}`;
        }
        name = resolvers.getStateName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'state' && Number(sourceId) === Number(idNum)) return match;
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            return `${open}[[STATE:${id}:${name}]]${close}`;
        }
        name = resolvers.getWeaponName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'weapon' && Number(sourceId) === Number(idNum)) return match;
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            return `${open}[[WEAPON:${id}:${name}]]${close}`;
        }
        name = resolvers.getArmorName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'armor' && Number(sourceId) === Number(idNum)) return match;
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            return `${open}[[ARMOR:${id}:${name}]]${close}`;
        }
        name = resolvers.getItemName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'item' && Number(sourceId) === Number(idNum)) return match;
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            return `${open}[[ITEM:${id}:${name}]]${close}`;
        }
        name = resolvers.getEnemyName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'enemy' && Number(sourceId) === Number(idNum)) return match;
            const before = string[offset - 1];
            const after = match[match.length - 1];
            const open = before === '(' ? '(' : '[';
            const close = after === ')' ? ')' : ']';
            return `${open}[[ENEMY:${id}:${name}]]${close}`;
        }
        return match;
    });
    
    // Pattern 8: Standalone "#123" when it appears to be a reference (not part of a number)
    // This is more aggressive - only replace if it's clearly a standalone reference
    result = result.replace(/\b#\s*(\d+)\b/g, (match, id, offset, string) => {
        const idNum = parseInt(id);
        // Check if this is part of a larger pattern we've already handled
        const before = string.substring(Math.max(0, offset - 20), offset);
        const after = string.substring(offset + match.length, Math.min(string.length, offset + match.length + 20));
        
        // If preceded by "Skill", "State", etc., skip (already handled)
        if (/\b(Skill|State|Weapon|Armor|Item|Enemy)\s*$/i.test(before)) {
            return match;
        }
        
        // Try all resolvers
        let name = resolvers.getSkillName(id);
        if (name) {
            // RULE: Self-references must be plain text only, NOT cross-reference links
            // If a skill references itself, show just the name (e.g., "Piercing Iron Spear")
            // If a skill references another skill, create a cross-reference link (e.g., "[[SKILL:123:Other Skill]]")
            // This prevents circular navigation and keeps self-references as informational text only
            if (sourceType === 'skill' && Number(sourceId) === Number(idNum)) {
                return name; // Self-reference: return plain text name only
            }
            
            // Not a self-reference: create cross-reference marker for linking
            return `[[SKILL:${id}:${name}]]`;
        }
        name = resolvers.getStateName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'state' && Number(sourceId) === Number(idNum)) return match;
            return `[[STATE:${id}:${name}]]`;
        }
        name = resolvers.getWeaponName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'weapon' && Number(sourceId) === Number(idNum)) return match;
            return `[[WEAPON:${id}:${name}]]`;
        }
        name = resolvers.getArmorName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'armor' && Number(sourceId) === Number(idNum)) return match;
            return `[[ARMOR:${id}:${name}]]`;
        }
        name = resolvers.getItemName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'item' && Number(sourceId) === Number(idNum)) return match;
            return `[[ITEM:${id}:${name}]]`;
        }
        name = resolvers.getEnemyName(id);
        if (name) {
            // Skip if this is a self-reference
            // Ensure both are compared as numbers to handle type mismatches
            if (sourceType === 'enemy' && Number(sourceId) === Number(idNum)) return match;
            return `[[ENEMY:${id}:${name}]]`;
        }
        return match;
    });
    
    // Restore the original markers
    markerPlaceholders.forEach((marker, index) => {
        result = result.replace(`__MARKER_PLACEHOLDER_${index}__`, marker);
    });
    
    return result;
}

// ID reference logging and summary
const idRefStats = {
    totalDetections: 0,
    totalReplacements: 0,
    unresolvedDetections: 0,
    byType: { skills: 0, states: 0, weapons: 0, armors: 0, enemies: 0, items: 0 },
};

function detectIdReference(text) {
    if (!text) return false;
    
    // First, remove all existing markers to avoid false positives
    // Markers are in format [[TYPE:ID:NAME]]
    const textWithoutMarkers = text.replace(/\[\[[^\]]+\]\]/g, '');
    
    const patterns = [
        /\b(Skill|State|Weapon|Armor|Item|Enemy)\s*#\s*\d+/i,
        /[\[(]\s*#\s*\d+\s*[\])]/,
        /\b#\s*\d+\b/,
    ];
    return patterns.some(rx => rx.test(textWithoutMarkers));
}

function resolveAndLog(text, resolvers, sourceType, sourceId, fieldName) {
    const before = text || "";
    
    // Helper function to check if text contains only self-references
    const isOnlySelfReference = (text) => {
        if (!detectIdReference(text)) return false;
        
        const idPatterns = [
            /Skill\s*#\s*(\d+)/gi,
            /State\s*#\s*(\d+)/gi,
            /Weapon\s*#\s*(\d+)/gi,
            /Armor\s*#\s*(\d+)/gi,
            /Item\s*#\s*(\d+)/gi,
            /Enemy\s*#\s*(\d+)/gi,
            /[\[(]\s*#\s*(\d+)\s*[\])]/g,
            /\b#\s*(\d+)\b/g
        ];
        
        // Extract all IDs from the text
        const allIds = [];
        for (const pattern of idPatterns) {
            const matches = [...text.matchAll(pattern)];
            for (const match of matches) {
                allIds.push(parseInt(match[1]));
            }
        }
        
        // If no IDs found, it's not a self-reference
        if (allIds.length === 0) return false;
        
        // Check if all IDs match the sourceId (meaning all are self-references)
        return allIds.every(id => sourceId && id === sourceId);
    };
    
    // Only count detection if it's not a self-reference
    if (detectIdReference(before) && !isOnlySelfReference(before)) {
        idRefStats.totalDetections += 1;
    }
    
    const after = resolveIDReferences(before, resolvers, sourceType, sourceId);
    if (after !== before) {
        idRefStats.totalReplacements += 1;
        const key = `${sourceType}s`;
        if (idRefStats.byType[key] !== undefined) idRefStats.byType[key] += 1;
        // Don't log successful resolutions - only log errors/warnings
    } else if (detectIdReference(after) && !isOnlySelfReference(after)) {
        // Only count as unresolved if it's not a self-reference
        idRefStats.unresolvedDetections += 1;
        console.warn(`🟨 IDRef unresolved in ${sourceType} ${sourceId} [${fieldName}]: "${String(before).substring(0, 100)}..."`);
    }
    return after;
}

// Comprehensive translation function for skill notes
function translateNote(note, skillsData = null, statesData = null, sourceType = 'note', sourceId = null) {
    if (!note) return { english: "", japanese: note || "", untranslated: false };
    if (!containsJapanese(note)) {
        return { english: note.trim(), japanese: "", untranslated: false };
    }
    
    // Normalize whitespace: trim and replace multiple spaces/newlines, but preserve full-width spaces for translation matching
    // First, normalize regular spaces and tabs, but keep full-width spaces (　) for now
    let english = convertJapanesePunctuationKeepSpaces(note.trim()).replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n');
    // Then normalize full-width spaces separately (after translations, we'll convert them)
    english = english.replace(/　+/g, '　');
    let hasTranslation = false;
    const originalNote = note;
    
    // Helper function to get skill name by ID
    // Returns Skill #ID format so ID reference resolver can process it
    const getSkillName = (id) => {
        return `Skill #${id}`;
    };
    
    // Helper function to get state name by ID
    // Returns State #ID format so ID reference resolver can process it
    const getStateName = (id) => {
        return `State #${id}`;
    };
    
    // Pattern-based translations with parameters (APPLY THESE FIRST before simple text translations)
    const patterns = [
        // Cooldown
        { regex: /<クールタイム:(\d+)>/g, replacement: (m, p1) => `Cooldown: ${p1} turns` },
        
        // Turn consumption
        { regex: /\[hzm\]ターン消費無し:(\d+)/g, replacement: (m, p1) => `Does not consume a turn (${p1} turns)` },
        
        // Defense ignore rate
        { regex: /<防御状態無視率:(\d+)>/g, replacement: (m, p1) => `Ignores ${p1}% defense` },
        
        // Damage penetration
        { regex: /<ダメージ率貫通:(\d+),(\d+)>/g, replacement: (m, p1, p2) => `Damage penetration: ${p2}%` },
        
        // HP conversion attack
        { regex: /<HP変換攻撃:(\d+),(\d+)>/g, replacement: (m, p1, p2) => `HP drain: ${p2}%` },
        { regex: /<変換攻撃判定:(\d+)>/g, replacement: (m, p1) => `HP conversion rate: ${p1}%` },
        
        // Additional action after use with chance
        { regex: /<使用後追加行動:(\d+),(-?\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const skillName = getSkillName(p1);
            return `After use: ${p3}% chance to cast "${skillName}"`;
        }},
        // Additional action after use without chance (when chance parameter is omitted, defaults to 100%)
        { regex: /<使用後追加行動:(\d+),(-?\d+)>/g, replacement: (m, p1, p2) => {
            const skillName = getSkillName(p1);
            return `After use: Casts "${skillName}"`;
        }},
        
        // Delayed triggers - after action
        { regex: /<行動後遅延発動:(\d+),(\d+),(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3, p4, p5) => {
            const skillName = getSkillName(p2);
            return `After ${p3} turns: ${p5}% chance to trigger "${skillName}"`;
        }},
        // Delayed triggers - standard
        { regex: /<遅延発動:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const skillName = getSkillName(p2);
            return `After ${p3} turns: Triggers "${skillName}"`;
        }},
        
        // State changes - when user has a certain state, this skill transforms
        { regex: /<ステート変化:(\d+),(\d+)>/g, replacement: (m, p1, p2) => {
            const skillName = getSkillName(p1);
            const stateName = getStateName(p2);
            return `When user has "${stateName}": Transforms into "${skillName}"`;
        }},
        
        // User effects - applies a skill effect to the user
        { regex: /<使用者効果 (\d+)>/g, replacement: (m, p1) => {
            const skillName = getSkillName(p1);
            return `Applies to user: "${skillName}" effects`;
        }},
        
        // HP consumption
        { regex: /<消費最大ＨＰ (\d+)%>/g, replacement: (m, p1) => `Consumes ${p1}% max HP` },
        
        // Counter skill
        { regex: /<反撃スキル (\d+)>/g, replacement: (m, p1) => {
            const skillName = getSkillName(p1);
            return `Counter skill: "${skillName}"`;
        }},
        
        // Simple tags without parameters
        { regex: /<運無視ステート付与>/g, replacement: () => `Ignores luck for state application` },
        { regex: /<運無視弱体付与>/g, replacement: () => `Ignores luck for debuff application` },
        { regex: /<反撃可能>/g, replacement: () => `Can counter` },
        
        // Weapon-specific patterns
        { regex: /<攻撃ID変更:(\d+)>/g, replacement: (m, p1) => {
            const skillName = getSkillName(p1);
            return `Changes attack to: "${skillName}"`;
        }},
        { regex: /初期武器：(.+)/g, replacement: (m, p1) => {
            const classNames = {
                "聖職者": "Cleric",
                "騎士": "Knight",
                "盗賊": "Thief",
                "魔術師": "Mage",
                "戦士": "Warrior",
                "狩人": "Hunter",
                "探索者": "Explorer",
                "もこもこ": "Mokomoko"
            };
            const className = classNames[p1] || p1;
            return `Initial weapon: ${className}`;
        }},
        { regex: /スケルトン　ドロップ|スケルトンドロップ/g, replacement: () => `Dropped by skeleton` },
        { regex: /公爵夫人の館/g, replacement: () => `Duchess's Mansion` },
        // Order matters: more specific patterns first
        { regex: /リデル墓地　井戸/g, replacement: () => `Liddell Cemetery Well` },
        { regex: /リデル墓地/g, replacement: () => `Liddell Cemetery` },
        
        // HP recovery patterns
        { regex: /<HP回復無効:(\d+)>/g, replacement: (m, p1) => `HP recovery disabled (${p1}%)` },
        { regex: /<HP回復反転:(\d+)>/g, replacement: (m, p1) => `HP recovery reversed (${p1}%)` },
        { regex: /<保存禁止>/g, replacement: () => `Save disabled` },
        { regex: /<必中絶対回避>/g, replacement: () => `Always hits, absolute evasion` },
        
        // Hit patterns
        { regex: /<物理絶対命中>/g, replacement: () => `Physical attacks always hit` },
        { regex: /<魔法絶対命中>/g, replacement: () => `Magic attacks always hit` },
        
        // Skill/item patterns
        { regex: /<アイテム封印>/g, replacement: () => `Items sealed` },
        { regex: /<スキル無効:(\d+)>/g, replacement: (m, p1) => {
            const skillName = getSkillName(p1);
            return `Skill disabled: "${skillName}"`;
        }},
        { regex: /<全回避時スキル:(\d+)>/g, replacement: (m, p1) => {
            const skillName = getSkillName(p1);
            return `On full evasion: Casts "${skillName}"`;
        }},
        
        // State removal patterns
        { regex: /<強制自然解除時ステート:(\d+)>/g, replacement: (m, p1) => {
            const stateName = getStateName(p1);
            return `When naturally removed: Applies "${stateName}"`;
        }},
        
        // Bonus patterns
        { regex: /バンスナ特攻/g, replacement: () => `Bandersnatch bonus damage` },
        
        // Location names
        { regex: /スケルトン　ドロップ|スケルトンドロップ/g, replacement: () => `Dropped by skeleton` },
        { regex: /燻りの森/g, replacement: () => `Smoldering Forest` },
        { regex: /茸村/g, replacement: () => `Mushroom Village` },
        { regex: /オイスター/g, replacement: () => `Oyster` },
        { regex: /名無しの森/g, replacement: () => `Nameless Forest` },
        { regex: /オックス・ウォード/g, replacement: () => `Ox Ward` },
        { regex: /ウサギ穴/g, replacement: () => `Rabbit Hole` },
        // Order matters: more specific patterns first
        { regex: /無限食　ミミック/g, replacement: () => `Infinite Food Mimic` },
        { regex: /無限食物|無限食/g, replacement: () => `Infinite Food` },
        { regex: /公爵館　ミミック/g, replacement: () => `Duchess's Mansion Mimic` },
        { regex: /公爵館|公爵夫人の館|侯爵夫人の館/g, replacement: () => `Duchess's Mansion` },
        { regex: /精神病棟/g, replacement: () => `Psychiatric Ward` },
        { regex: /ハイン/g, replacement: () => `Hain` },
        { regex: /ヴァーナイイベント/g, replacement: () => `Vernai event` },
        { regex: /バンスナソウル/g, replacement: () => `Bandersnatch Soul` },
        { regex: /ケッチドロップ/g, replacement: () => `Dropped by Ketch` },
        { regex: /カルキノスドロップ/g, replacement: () => `Dropped by Karkinos` },
        { regex: /橋のたもと/g, replacement: () => `Foot of the bridge` },
        { regex: /血涙の池/g, replacement: () => `Blood Tears Pool` },
        { regex: /血涙/g, replacement: () => `Blood Tears` },
        // Order matters: more specific patterns first - "ぺろぺろちょうだい" must come before "ぺろぺろ"
        { regex: /ぺろぺろちょうだい!でのちいさなメダル的立場/g, replacement: () => `Lick Lick Please! Small Medal position` },
        { regex: /ぺろぺろちょうだい/g, replacement: () => `Lick Lick Please` },
        { regex: /ぺろぺろバード/g, replacement: () => `Lick Lick Bird` },
        { regex: /ジャブジャブ落/g, replacement: () => `Jab Jab Drop` },
        { regex: /ぺろぺろ/g, replacement: () => `Lick Lick` },
        // Order matters: more specific patterns first
        { regex: /リポン　ミミック/g, replacement: () => `Ribbon Mimic` },
        { regex: /リポン大聖堂|リポン/g, replacement: () => `Ribbon Cathedral` },
        { regex: /霧の公園/g, replacement: () => `Fog Park` },
        { regex: /昇降機/g, replacement: () => `Elevator` },
        { regex: /刑史のビースト/g, replacement: () => `Executioner's Beast` },
        { regex: /ウミガメモドキ|ウミガメレストラン/g, replacement: () => `Sea Turtle Restaurant` },
        { regex: /クリミア/g, replacement: () => `Crimia` },
        { regex: /ジャバソウル/g, replacement: () => `Jabberwock Soul` },
        { regex: /ジャブソウル/g, replacement: () => `Jab Soul` },
        { regex: /嘆きの浜辺/g, replacement: () => `Beach of Sorrow` },
        { regex: /混沌ダンジョン/g, replacement: () => `Chaos Dungeon` },
        
        // More location names
        { regex: /フリッセル/g, replacement: () => `Frisell` },
        // Order matters: more specific patterns first
        { regex: /ラドウィッジ街　上層|ラドウィッジ街上層/g, replacement: () => `Radowitz Street Upper Level` },
        { regex: /ラドウィッジ上層/g, replacement: () => `Radowitz Upper Level` },
        { regex: /ラドウィッジ市街/g, replacement: () => `Radowitz City` },
        { regex: /ラドウィッジ街/g, replacement: () => `Radowitz Street` },
        { regex: /ラドウィッジ/g, replacement: () => `Radowitz` },
        { regex: /屠殺場/g, replacement: () => `Slaughterhouse` },
        { regex: /病みたる時計塔|時計塔/g, replacement: () => `Sick Clock Tower` },
        { regex: /心臓の庭園/g, replacement: () => `Garden of Hearts` },
        { regex: /帽子屋/g, replacement: () => `Hatter's House` },
        { regex: /ウィンターベル/g, replacement: () => `Winterbell` },
        { regex: /胞子の森/g, replacement: () => `Spore Forest` },
        { regex: /憂さ晴らしソウル/g, replacement: () => `Vent Souls` },
        { regex: /フランクリンボルヴォルト/g, replacement: () => `Franklin Boltvolt` },
        { regex: /カキお使い/g, replacement: () => `Oyster Messenger` },
        { regex: /イグゾー/g, replacement: () => `Igzo` },
        { regex: /クイーン・ランド/g, replacement: () => `Queen's Land` },
        { regex: /深海/g, replacement: () => `Deep Sea` },
        { regex: /ジャックのソウル/g, replacement: () => `Jack's Soul` },
        { regex: /キャプテン・キッド/g, replacement: () => `Captain Kidd` },
        { regex: /エレバス号/g, replacement: () => `Erebus` },
        { regex: /船の墓場/g, replacement: () => `Ship Graveyard` },
        { regex: /船乗り　ドロップ/g, replacement: () => `Dropped by sailor` },
        { regex: /ビリングズゲート/g, replacement: () => `Billingsgate` },
        { regex: /首切り案内所/g, replacement: () => `Executioner's Office` },
        { regex: /酒場/g, replacement: () => `Tavern` },
        { regex: /キャロル川/g, replacement: () => `Carroll River` },
        { regex: /魔女の家の残骸/g, replacement: () => `Witch's House Ruins` },
        { regex: /亡者コック/g, replacement: () => `Undead Cook` },
        { regex: /一角獣の森/g, replacement: () => `Unicorn Forest` },
        { regex: /獅子の砦/g, replacement: () => `Lion's Fortress` },
        { regex: /雪原/g, replacement: () => `Snowfield` },
        // Order matters: more specific patterns first
        { regex: /白の城下町/g, replacement: () => `White Castle Town` },
        { regex: /白の城下街/g, replacement: () => `White Castle Town Street` },
        { regex: /白の城下/g, replacement: () => `White Castle Town` },
        { regex: /冬鐘の風のソウル/g, replacement: () => `Winter Bell Wind's Soul` },
        { regex: /狂気山脈/g, replacement: () => `Madness Mountain Range` },
        
        // Character/Enemy names
        { regex: /グール　ドロップ/g, replacement: () => `Dropped by Ghoul` },
        { regex: /ドロップ　紳士/g, replacement: () => `Dropped by Gentleman` },
        { regex: /マリー・ハドソンイベント　死体/g, replacement: () => `Mary Hudson event corpse` },
        { regex: /ソニー・ビーン/g, replacement: () => `Sonny Bean` },
        { regex: /アーチボルド/g, replacement: () => `Archibald` },
        { regex: /フレデリック/g, replacement: () => `Frederick` },
        { regex: /逃亡騎士ジム/g, replacement: () => `Fleeing Knight Jim` },
        { regex: /悪夢霊　アメリア|悪夢霊/g, replacement: () => `Nightmare Spirit Amelia` },
        { regex: /クリスティ/g, replacement: () => `Christie` },
        { regex: /ハロルド/g, replacement: () => `Harold` },
        { regex: /ピエロ/g, replacement: () => `Pierrot` },
        { regex: /スウィーニートッド/g, replacement: () => `Sweeney Todd` },
        { regex: /パンプキン・オー/g, replacement: () => `Pumpkin O` },
        { regex: /ブージャム/g, replacement: () => `Boojam` },
        { regex: /ブッチャーのソウル/g, replacement: () => `Butcher's Soul` },
        { regex: /バイロン/g, replacement: () => `Byron` },
        { regex: /巨人の家のソウル/g, replacement: () => `Giant's House Soul` },
        { regex: /ハノーヴァー/g, replacement: () => `Hanover` },
        { regex: /ハートの騎士のソウル/g, replacement: () => `Heart Knight's Soul` },
        { regex: /スペードの騎士のソウル/g, replacement: () => `Spade Knight's Soul` },
        { regex: /クラブの騎士のソウル/g, replacement: () => `Club Knight's Soul` },
        { regex: /童話コンプリート/g, replacement: () => `Fairy Tale Complete` },
        { regex: /クティ/g, replacement: () => `Kuti` },
        // Order matters: more specific patterns first
        { regex: /黒髭の背後に存在/g, replacement: () => `Exists behind Blackbeard` },
        { regex: /黒髭を倒すと消滅/g, replacement: () => `Disappears when Blackbeard is defeated` },
        { regex: /黒髭/g, replacement: () => `Blackbeard` },
        { regex: /カーナッキ/g, replacement: () => `Carnacki` },
        { regex: /リンダメア/g, replacement: () => `Lindamear` },
        { regex: /メイベル/g, replacement: () => `Mabel` },
        { regex: /ランジェリーナ/g, replacement: () => `Lingerina` },
        { regex: /麻袋女/g, replacement: () => `Sack Woman` },
        { regex: /ジキルとハイド/g, replacement: () => `Jekyll and Hyde` },
        // Order matters: more specific patterns first
        { regex: /トカゲのビル　誓約lv1/g, replacement: () => `Bill's Lizard Covenant Lv1` },
        { regex: /ビル/g, replacement: () => `Bill` },
        { regex: /イーディス/g, replacement: () => `Edith` },
        { regex: /イシュタムの天使/g, replacement: () => `Ishtam's Angel` },
        { regex: /ウェインライト/g, replacement: () => `Wayne Wright` },
        { regex: /ウサギの国/g, replacement: () => `Rabbit Country` },
        // Order matters: more specific patterns first
        { regex: /キャンディー交換/g, replacement: () => `Candy exchange` },
        { regex: /キャンディー/g, replacement: () => `Candy` },
        { regex: /クリミア看護墓地/g, replacement: () => `Crimia Nursing Cemetery` },
        { regex: /チェシャ贈り物/g, replacement: () => `Cheshire Gift` },
        { regex: /ブラウンリッグ/g, replacement: () => `Brownrigg` },
        { regex: /ブラックウェル　魔獣/g, replacement: () => `Blackwell Demon Beast` },
        { regex: /ヘイグ/g, replacement: () => `Hague` },
        { regex: /ぺろぺろちょうだい/g, replacement: () => `Lick Lick Please` },
        { regex: /ぺろぺろバード/g, replacement: () => `Lick Lick Bird` },
        { regex: /仲間出現/g, replacement: () => `Companion appears` },
        { regex: /公爵館　ミミック/g, replacement: () => `Duchess's Mansion Mimic` },
        { regex: /図書室の夢/g, replacement: () => `Library Dream` },
        { regex: /死体盗みヘア/g, replacement: () => `Corpse Thief Hair` },
        { regex: /輝星のビーストソウル/g, replacement: () => `Shining Star Beast's Soul` },
        
        // Special patterns
        { regex: /<自動蘇生:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const stateName = getStateName(p2);
            return `Auto-revive: ${p1} HP, applies "${stateName}" (${p3}% chance)`;
        }},
        { regex: /<自動蘇生破損:(\d+)>/g, replacement: (m, p1) => `Auto-revive break chance: ${p1}%` },
        { regex: /<戦闘前強化付与:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const stateName = getStateName(p1);
            return `Before battle: ${p3}% chance to apply "${stateName}" (${p2} turns)`;
        }},
        { regex: /死んだ回数(\d+)/g, replacement: (m, p1) => `Death count: ${p1}` },
        
        // Depth patterns - order matters: full phrases first before partial matches
        { regex: /深度１　１体ずつ/g, replacement: () => `Depth 1: One at a time` },
        { regex: /深度２　全員相手/g, replacement: () => `Depth 2: All opponents` },
        
        // Initial weapon/location patterns - handle "初期\nLocation" format
        { regex: /初期武器：(.+)/g, replacement: (m, p1) => {
            const classNames = {
                "聖職者": "Cleric",
                "騎士": "Knight",
                "盗賊": "Thief",
                "魔術師": "Mage",
                "戦士": "Warrior",
                "狩人": "Hunter",
                "探索者": "Explorer",
                "もこもこ": "Mokomoko"
            };
            const className = classNames[p1] || p1;
            return `Initial weapon: ${className}`;
        }},
        { regex: /初期\n([^\n]+)/g, replacement: (m, p1) => {
            // Translate the location part if it's still in Japanese
            let location = p1;
            // Location will be translated by other patterns
            return `Initial: ${location}`;
        }},
        { regex: /^初期\s*$/gm, replacement: () => `Initial` },
        { regex: /^初期$/gm, replacement: () => `Initial` },
        
        // Weapon notes
        { regex: /老騎士のソウル|首狩りのソウル/g, replacement: () => `Soul` },
        { regex: /神殿騎士/g, replacement: () => `Temple Knight` },
        
        // Battle state patterns
        { regex: /<戦闘前ステート付与:(\d+),(\d+)>/g, replacement: (m, p1, p2) => {
            const stateName = getStateName(p1);
            return `Before battle: ${p2}% chance to apply "${stateName}"`;
        }},
        { regex: /<戦闘前強化付与:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const stateName = getStateName(p1);
            return `Before battle: ${p3}% chance to apply "${stateName}" (${p2} turns)`;
        }},
        { regex: /<自動蘇生:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const stateName = getStateName(p2);
            return `Auto-revive: ${p1} HP, applies "${stateName}" (${p3}% chance)`;
        }},
        
        // Location patterns
        { regex: /場所：(.+)/g, replacement: (m, p1) => {
            // Handle location name translations
            const locationTranslations = {
                "ケッチドロップ": "Dropped by Ketch",
                "スケルトンドロップ": "Dropped by skeleton"
            };
            const location = locationTranslations[p1] || p1;
            return `Location: ${location}`;
        }},
        
        // General terms - order matters: more specific first
        { regex: /混沌ダンジョン/g, replacement: () => `Chaos Dungeon` },
        { regex: /混沌/g, replacement: () => `Chaos` },
        
        // Synthesis patterns
        // Format: <合成設定:category,itemId,quantity>
        // Parameter 1: Category (0 = item synthesis)
        // Parameter 2: Item ID used as currency (49 = Candy)
        // Parameter 3: Quantity required
        { regex: /<合成設定:(\d+),(\d+),(\d+)>/g, replacement: (m, p1, p2, p3) => {
            const quantity = parseInt(p3);
            const itemId = parseInt(p2);
            // Item ID 49 is "Candy" - the synthesis currency
            if (itemId === 49) {
                return `Cost: ${quantity} ${quantity === 1 ? 'Candy' : 'Candies'}`;
            }
            // Fallback for other item IDs (if any exist)
            return `Cost: ${quantity} × Item #${itemId}`;
        }}
    ];
    
    // Apply all pattern-based translations FIRST
    // Apply patterns multiple times until no more matches (in case patterns create new matches)
    let changed = true;
    while (changed) {
        changed = false;
    for (const pattern of patterns) {
            pattern.regex.lastIndex = 0; // Reset regex state
        if (pattern.regex.test(english)) {
                pattern.regex.lastIndex = 0; // Reset again before replace
                const newEnglish = english.replace(pattern.regex, pattern.replacement);
                if (newEnglish !== english) {
                    english = newEnglish;
            hasTranslation = true;
                    changed = true;
                }
            }
        }
    }
    
    // Then apply simple text translations for any remaining Japanese text
    // Process longer/more specific translations first to avoid conflicts
    for (const [jpn, eng] of sortedTranslationEntries) {
        if (!jpn) continue;
        if (english.includes(jpn)) {
            // Skip if this translation would create a duplicate (e.g., if we already have the bracketed version)
            // Check if the English translation already exists in the text
            if (jpn.includes('[') && eng.includes('[')) {
                // This is a bracketed translation - check if the unbracketed version is already in the text
                const unbracketedJpn = jpn.replace(/[\[\]]/g, '');
                const unbracketedEng = eng.replace(/[\[\]]/g, '');
                // If the unbracketed English is already in the text and we're about to add the bracketed version,
                // skip to avoid creating duplicates
                if (english.includes(unbracketedEng) && !english.includes(eng)) {
                    // Only add if the bracketed version isn't already there
                    continue;
                }
            } else if (!jpn.includes('[') && eng.includes('[')) {
                // This is an unbracketed -> bracketed translation
                // Skip if the bracketed version is already in the text
                const bracketedEng = `[${eng}]`;
                if (english.includes(bracketedEng)) {
                    continue;
                }
            }
            
            english = english.replace(new RegExp(jpn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), eng);
            hasTranslation = true;
        }
    }
    
    // Convert remaining full-width spaces to regular spaces
    english = english.replace(/　/g, ' ');

    // Detect if there's still Japanese text remaining (untranslated)
    // Do this BEFORE newline filtering to catch any remaining Japanese
    const hasUntranslated = containsJapanese(english);
    
    // Handle newlines - replace \n with proper line breaks in display
    if (english.includes('\n')) {
        english = english.split('\n').filter(line => line.trim() !== '').join('\n');
    }
    
    // If we have translation but there's still Japanese, log it
    // Only warn if there's actually untranslated content (not just empty string)
    if (hasUntranslated && hasTranslation && english.trim() !== '') {
        console.warn(`⚠️  Partially untranslated ${sourceType} (ID: ${sourceId}): "${originalNote.substring(0, 100)}..."`);
    }
    
    // If no translation was found, keep the runtime-facing English field empty
    // while preserving the original text in the Japanese metadata field.
    if (!hasTranslation && hasUntranslated && english.trim() !== '') {
        console.warn(`⚠️  Completely untranslated ${sourceType} (ID: ${sourceId}): "${originalNote.substring(0, 100)}..."`);
        english = "";
    }
    
    return {
        english,
        japanese: note,
        untranslated: hasUntranslated
    };
}

function processGameData(gameId) {
    console.log(`\n========================================`);
    console.log(`Processing Game: ${gameId}`);
    console.log(`========================================`);

    const dataDir = path.join(__dirname, '..', 'original-data', gameId, 'mv-converted');
    if (!fs.existsSync(dataDir)) {
        console.warn(`⚠️  Skipping ${gameId} (data directory not found: ${dataDir})`);
        return null;
    }

    // Load game-specific data files
    systemData = JSON.parse(fs.readFileSync(path.join(dataDir, 'System.json'), 'utf8'));
    statesData = JSON.parse(fs.readFileSync(path.join(dataDir, 'States.json'), 'utf8'));
    skillsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'Skills.json'), 'utf8'));
    weaponsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'Weapons.json'), 'utf8'));
    armorsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'Armors.json'), 'utf8'));
    enemiesData = JSON.parse(fs.readFileSync(path.join(dataDir, 'Enemies.json'), 'utf8'));
    itemsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'Items.json'), 'utf8'));
    commonEventsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'CommonEvents.json'), 'utf8'));

    // Populate mapping tables (using game-specific systemData)
    elements = (systemData.elements || []).map((el, idx) => {
        if (idx === 6) return "Water";
        return translateSimpleString(el) || "";
    });
    weaponTypes = (systemData.weaponTypes || []).map(wt => weaponTypeTranslations[wt] || wt || "");
    armorTypes = (systemData.armorTypes || []).map(at => armorTypeTranslations[at] || at || "");
    equipTypes = systemData.equipTypes || [];
    skillTypes = systemData.skillTypes || [];

    // Reset stats
    idRefStats.totalDetections = 0;
    idRefStats.totalReplacements = 0;
    idRefStats.unresolvedDetections = 0;
    idRefStats.byType = { skills: 0, states: 0, weapons: 0, armors: 0, enemies: 0, items: 0 };

    // Create ID resolvers
    idResolvers = createIDResolvers(skillsData, statesData, weaponsData, armorsData, itemsData, enemiesData);

// Process skills data
console.log('  Processing skills...');
const processedSkills = skillsData
    .filter(skill => skill !== null) // Remove null entries
    .filter(skill => skill.name && skill.name.trim() !== '') // Remove nameless skills
    .map(skill => {
        const translated = translateNote(skill.note, skillsData, statesData, 'skill', skill.id);
        
        // Check for untranslated Japanese in name and description
        let skillName = translateSimpleString(skill.name);
        let skillDescription = translateSimpleString(skill.description);
        
        // Resolve ID references in text
        skillName = resolveAndLog(skillName, idResolvers, 'skill', skill.id, 'name');
        skillDescription = resolveAndLog(skillDescription, idResolvers, 'skill', skill.id, 'description');
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'skill', skill.id, 'note');
        }
        
        if (translated.english) {
            // Note translation already processed
        }
        
        if (containsJapanese(skillName)) {
            console.warn(`⚠️  Untranslated Japanese in skill name (ID: ${skill.id}): "${skillName}"`);
        }
        if (containsJapanese(skillDescription)) {
            console.warn(`⚠️  Untranslated Japanese in skill description (ID: ${skill.id}): "${skillDescription.substring(0, 100)}..."`);
        }
        
        return {
            id: skill.id,
            name: skillName,
            description: skillDescription,
            japaneseName: containsJapanese(skill.name) && skill.name !== skillName ? skill.name : undefined,
            japaneseDescription: containsJapanese(skill.description) && skill.description !== skillDescription ? skill.description : undefined,
            iconIndex: skill.iconIndex,
            mpCost: skill.mpCost,
            // NOTE: tpCost and tpGain have been removed - DO NOT add them back
            message1: (() => {
                let msg = convertJapanesePunctuation(skill.message1);
                msg = resolveAndLog(msg, idResolvers, 'skill', skill.id, 'message1');
                if (containsJapanese(msg)) {
                    console.warn(`⚠️  Untranslated Japanese in skill message1 (ID: ${skill.id}): "${msg.substring(0, 100)}..."`);
                }
                return msg;
            })(),
            message2: (() => {
                let msg = convertJapanesePunctuation(skill.message2);
                msg = resolveAndLog(msg, idResolvers, 'skill', skill.id, 'message2');
                if (containsJapanese(msg)) {
                    console.warn(`⚠️  Untranslated Japanese in skill message2 (ID: ${skill.id}): "${msg.substring(0, 100)}..."`);
                }
                return msg;
            })(),
            
            // Resolved names
            scope: {
                id: skill.scope,
                name: scopeTypes[skill.scope] || `Unknown (${skill.scope})`
            },
            occasion: {
                id: skill.occasion,
                name: occasionTypes[skill.occasion] || `Unknown (${skill.occasion})`
            },
            hitType: {
                id: skill.hitType,
                name: hitTypes[skill.hitType] || `Unknown (${skill.hitType})`
            },
            skillType: {
                id: skill.stypeId,
                name: skillTypes[skill.stypeId] || "None"
            },
            
            // Damage information
            damage: {
                type: {
                    id: skill.damage.type,
                    name: damageTypes[skill.damage.type] || "None"
                },
                element: {
                    id: skill.damage.elementId,
                    name: skill.damage.elementId === -1 ? "Normal Attack" : 
                          skill.damage.elementId === 0 ? "None" :
                          (() => {
                              const elementName = elements[skill.damage.elementId] || `Unknown`;
                              // Create cross-reference for actual elements (> 0): [[ELEMENT:ID:NAME]]
                              return skill.damage.elementId > 0 
                                  ? `[[ELEMENT:${skill.damage.elementId}:${elementName}]]`
                                  : elementName;
                          })()
                },
                formula: skill.damage.formula,
                readableFormula: skill.damage.formula ? skill.damage.formula
                    .replace(/a\.atk/g, "Attacker's ATK")
                    .replace(/a\.def/g, "Attacker's DEF")
                    .replace(/a\.mat/g, "Attacker's MAT")
                    .replace(/a\.mdf/g, "Attacker's MDF")
                    .replace(/a\.agi/g, "Attacker's AGI")
                    .replace(/a\.luk/g, "Attacker's LUK")
                    .replace(/a\.hp/g, "Attacker's HP")
                    .replace(/a\.mp/g, "Attacker's MP")
                    .replace(/a\.mhp/g, "Attacker's Max HP")
                    .replace(/a\.mmp/g, "Attacker's Max MP")
                    .replace(/b\.def/g, "Target's DEF")
                    .replace(/b\.mdf/g, "Target's MDF")
                    .replace(/b\.atk/g, "Target's ATK")
                    .replace(/b\.mat/g, "Target's MAT")
                    .replace(/b\.agi/g, "Target's AGI")
                    .replace(/b\.luk/g, "Target's LUK")
                    .replace(/b\.hp/g, "Target's HP")
                    .replace(/b\.mp/g, "Target's MP")
                    .replace(/b\.mhp/g, "Target's Max HP")
                    .replace(/b\.mmp/g, "Target's Max MP") : "",
                variance: skill.damage.variance,
                critical: skill.damage.critical
            },
            
            // Other stats
            successRate: skill.successRate,
            repeats: skill.repeats,
            speed: skill.speed,
            animationId: skill.animationId,
            
            // Required weapon types
            requiredWeaponTypes: [
                skill.requiredWtypeId1 > 0 ? weaponTypes[skill.requiredWtypeId1] : null,
                skill.requiredWtypeId2 > 0 ? weaponTypes[skill.requiredWtypeId2] : null
            ].filter(Boolean),
            
            // Process effects - filter out meaningless ones
            effects: skill.effects
                .filter(effect => {
                    // Filter out placeholder/meaningless effects
                    if ((effect.code === 21 || effect.code === 22) && effect.dataId === 0) return false;
                    return true;
                })
                .map(effect => {
                    // CRITICAL: Always preserve original raw values from JSON file for "Show Original Data" feature
                    // These are the ONLY values that should be shown when displaying "original data"
                    // DO NOT add processed/transformed values (like chance, stateName, percent, etc.) to original data display
                    // Always preserve these raw values - they come directly from the original JSON file
                    // Assign them directly in the object initialization (same approach as items) to ensure they're always included
                    const effectInfo = {
                        code: effect.code,
                        codeName: effectCodes[effect.code] || `Unknown Effect`,
                        description: ""
                    };
                    
                    // CRITICAL: Always preserve raw values from original JSON - these are essential for "Show Original Data"
                    // These must be preserved exactly as they appear in the original JSON file
                    // The original JSON always has these properties, so assign them directly (same as items processing)
                    // IMPORTANT: Assign these BEFORE any processing that might modify the object
                    if (effect.dataId !== undefined) {
                        effectInfo.dataId = effect.dataId;
                    }
                    if (effect.value1 !== undefined) {
                        effectInfo.value1 = effect.value1;
                    }
                    if (effect.value2 !== undefined) {
                        effectInfo.value2 = effect.value2;
                    }
                    
                    // Add specific descriptions based on effect code - no IDs shown
                    if (effect.code === 21) { // Add State
                        const state = statesData.find(s => s && s.id === effect.dataId);
                        const rawName = state?.name && state.name.trim() !== '' ? state.name : `State #${effect.dataId}`;
                        const stateName = translateSimpleString(rawName);
                        const chance = Math.round(effect.value1 * 100);
                        effectInfo.stateName = stateName;
                        effectInfo.chance = chance;
                        // Insert cross-reference marker directly
                        const stateRef = `[[STATE:${effect.dataId}:${stateName}]]`;
                        effectInfo.description = chance < 100 
                            ? `${chance}% chance to inflict ${stateRef}`
                            : `Inflict ${stateRef}`;
                    } else if (effect.code === 22) { // Remove State
                        const state = statesData.find(s => s && s.id === effect.dataId);
                        const rawName = state?.name && state.name.trim() !== '' ? state.name : `State #${effect.dataId}`;
                        const stateName = translateSimpleString(rawName);
                        effectInfo.stateName = stateName;
                        // Insert cross-reference marker directly
                        const stateRef = `[[STATE:${effect.dataId}:${stateName}]]`;
                        effectInfo.description = `Remove ${stateRef}`;
                    } else if (effect.code === 31 || effect.code === 32) { // Buff/Debuff
                        const paramName = getBuffParameterName(effect.dataId);
                        const { turns, label } = getTurnInfo(effect.value1);
                        effectInfo.parameter = paramName;
                        effectInfo.turns = turns;
                        effectInfo.description = effect.code === 31 
                            ? `Increase ${paramName} for ${label}`
                            : `Decrease ${paramName} for ${label}`;
                    } else if (effect.code === 33 || effect.code === 34) { // Remove Buff/Debuff
                        const paramName = getBuffParameterName(effect.dataId);
                        effectInfo.parameter = paramName;
                        effectInfo.description = effect.code === 33 
                            ? `Remove ${paramName} increase`
                            : `Remove ${paramName} decrease`;
                    } else if (effect.code === 42) { // Raise Parameter (permanent growth)
                        const paramName = getBuffParameterName(effect.dataId);
                        const amount = Math.round(effect.value1 ?? 0);
                        effectInfo.parameter = paramName;
                        effectInfo.amount = amount;
                        const action = amount >= 0 ? 'Increase' : 'Decrease';
                        effectInfo.description = `${action} ${paramName} permanently by ${Math.abs(amount)}`;
                    } else if (effect.code === 11) { // Recover HP (can be negative for drain)
                        const percent = Math.round(effect.value1 * 100);
                        const flat = Math.round(effect.value2);
                        effectInfo.percent = percent;
                        effectInfo.flat = flat;
                        
                        // Determine if this is recovery or drain
                        const isRecovery = percent > 0 || flat > 0;
                        const action = isRecovery ? "Recover" : "Drain";
                        const absPercent = Math.abs(percent);
                        const absFlat = Math.abs(flat);
                        
                        if (absPercent > 0 && absFlat > 0) {
                            effectInfo.description = `${action} ${absPercent}% + ${absFlat} HP`;
                        } else if (absPercent > 0) {
                            effectInfo.description = `${action} ${absPercent}% HP`;
                        } else if (absFlat > 0) {
                            effectInfo.description = `${action} ${absFlat} HP`;
                        }
                    } else if (effect.code === 12) { // Recover MP (can be negative for drain)
                        const percent = Math.round(effect.value1 * 100);
                        const flat = Math.round(effect.value2);
                        effectInfo.percent = percent;
                        effectInfo.flat = flat;
                        
                        // Determine if this is recovery or drain
                        const isRecovery = percent > 0 || flat > 0;
                        const action = isRecovery ? "Recover" : "Drain";
                        const absPercent = Math.abs(percent);
                        const absFlat = Math.abs(flat);
                        
                        if (absPercent > 0 && absFlat > 0) {
                            effectInfo.description = `${action} ${absPercent}% + ${absFlat} MP`;
                        } else if (absPercent > 0) {
                            effectInfo.description = `${action} ${absPercent}% MP`;
                        } else if (absFlat > 0) {
                            effectInfo.description = `${action} ${absFlat} MP`;
                        }
                    } else if (effect.code === 41) { // Special Effect
                        effectInfo.description = specialEffectDescriptions[effect.dataId] || "Special Effect";
                    } else if (effect.code === 44) { // Common Event
                        const commonEvent = commonEventsData.find(ce => ce && ce.id === effect.dataId);
                        let commonEventName = commonEvent && commonEvent.name ? commonEvent.name : `Common Event #${effect.dataId}`;
                        // Store original Japanese name before translation
                        const originalJapaneseName = commonEvent && commonEvent.name && containsJapanese(commonEvent.name) && commonEventTranslations[commonEventName] ? commonEvent.name : null;
                        // Translate common event name if translation exists
                        if (commonEventTranslations[commonEventName]) {
                            commonEventName = commonEventTranslations[commonEventName];
                        }
                        effectInfo.commonEventName = commonEventName;
                        if (originalJapaneseName) {
                            effectInfo.originalJapaneseName = originalJapaneseName;
                            // Store Japanese version of description
                            const japaneseCommonEventRef = `[[COMMONEVENT:${effect.dataId}:${originalJapaneseName}]]`;
                            effectInfo.descriptionJapanese = `Triggers ${japaneseCommonEventRef}`;
                        }
                        // Insert cross-reference marker directly
                        const commonEventRef = `[[COMMONEVENT:${effect.dataId}:${commonEventName}]]`;
                        effectInfo.description = `Triggers ${commonEventRef}`;
                    }
                    
                    // Resolve ID references in effect description
                    if (effectInfo.description) {
                        effectInfo.description = resolveAndLog(effectInfo.description, idResolvers, 'skill', skill.id, 'effect');
                        // Check for untranslated Japanese in effect descriptions
                        if (containsJapanese(effectInfo.description)) {
                            console.warn(`⚠️  Untranslated Japanese in skill effect description (ID: ${skill.id}, effect code ${effect.code}): "${effectInfo.description.substring(0, 100)}..."`);
                        }
                    }
                    if (effectInfo.descriptionJapanese) {
                        effectInfo.descriptionJapanese = resolveAndLog(effectInfo.descriptionJapanese, idResolvers, 'skill', skill.id, 'effect');
                    }
                    
                    // CRITICAL: Ensure raw values are always present before returning
                    // These must be in the final object for "Show Original Data" to work
                    // Double-check that they're assigned (they come from the original JSON, so they should exist)
                    if (effect.dataId !== undefined) effectInfo.dataId = effect.dataId;
                    if (effect.value1 !== undefined) effectInfo.value1 = effect.value1;
                    if (effect.value2 !== undefined) effectInfo.value2 = effect.value2;
                    
                    return effectInfo;
                }),
            
            // Notes with translation
            note: translated
        };
    });

// Helper function to process traits (reusable for states and weapons)
function processTraits(traits, statesData, skillsData = null, elements = null) {
    return (traits || []).map(trait => {
        const traitInfo = {
            code: trait.code,
            codeName: stateTraitCodes[trait.code] || `Unknown Trait`,
            dataId: trait.dataId,
            value: trait.value,
            description: ""
        };
        
        // Generate readable descriptions based on trait code
        // NOTE: Only generate descriptions for codes with documented sources
        // All codes are currently marked as "Unknown" until sources are documented
        if (trait.code === 11) { // Element Rate
            // Element Rate is multiplicative (multiplies damage)
            if (elements && trait.dataId >= 0 && trait.dataId < elements.length) {
                const elementName = elements[trait.dataId] || `Element ${trait.dataId}`;
                const rate = trait.value;
                // Format as multiplier: value 2.0 = ×2.00, value 0.5 = ×0.50
                const multiplier = rate.toFixed(2);
                // Create cross-reference to element: [[ELEMENT:ID:NAME]]
                const elementRef = `[[ELEMENT:${trait.dataId}:${elementName}]]`;
                traitInfo.description = `${elementRef} damage rate: ×${multiplier}`;
            } else {
                const multiplier = trait.value ? trait.value.toFixed(2) : '?';
                traitInfo.description = `Element Rate (element ${trait.dataId || '?'}, rate ×${multiplier})`;
            }
        } else if (trait.code === 12) { // Debuff Rate
            // Debuff Rate is multiplicative (multiplies debuff probability)
            // dataId: parameter ID (0-7: standard parameters)
            const paramName = parameterNames[trait.dataId] || `Parameter ${trait.dataId}`;
            const rate = trait.value;
            // Format as multiplier: value 2.0 = ×2.00, value 0.5 = ×0.50
            const multiplier = rate.toFixed(2);
            traitInfo.description = `${paramName} debuff rate: ×${multiplier}`;
        } else if (trait.code === 13) { // State Rate
            // State Rate is multiplicative (multiplies state probability)
            const state = statesData.find(s => s && s.id === trait.dataId);
            // Use state name if available, otherwise use "State #X" as fallback
            const stateName = state?.name && state.name.trim() !== '' 
                ? translateSimpleString(state.name) 
                : `State #${trait.dataId}`;
            // Insert cross-reference marker directly
            const stateRef = `[[STATE:${trait.dataId}:${stateName}]]`;
            const rate = trait.value;
            // Format as multiplier: value 2.0 = ×2.00, value 0.5 = ×0.50
            const multiplier = rate.toFixed(2);
            traitInfo.description = `${stateRef} rate: ×${multiplier}`;
        } else if (trait.code === 14) { // State Resist
            // FIXED: dataId is a state ID, not a parameter ID
            // Note: According to RPG Maker VX Ace documentation, the presence of this trait implies 100% resistance
            // The value is not used - just having the trait means complete immunity
            const state = statesData.find(s => s && s.id === trait.dataId);
            // Use state name if available, otherwise use "State #X" as fallback
            const stateName = state?.name && state.name.trim() !== '' 
                ? translateSimpleString(state.name) 
                : `State #${trait.dataId}`;
            const stateRef = `[[STATE:${trait.dataId}:${stateName}]]`;
            traitInfo.description = `Immune to ${stateRef}`;
        } else if (trait.code === 21) { // Parameter
            // Parameter traits are multiplicative (Standard Parameters)
            // Get parameter name (0-7: standard parameters)
            let paramName = parameterNames[trait.dataId] || `Parameter ${trait.dataId}`;
            // Format as multiplier: value 2.0 = ×2.00, value 1.5 = ×1.50
            const multiplier = trait.value.toFixed(2);
            traitInfo.description = `${paramName} ×${multiplier}`;
        } else if (trait.code === 22) { // Ex-Parameter
            // Ex-Parameter: dataId is array index (0-9), maps to parameter IDs 8-16
            // SOURCE: editor-screenshot (200544.png) - parameter IDs are 8-16
            // The game data uses 0-based indices, so we map: index 0 → param 8, index 1 → param 9, etc.
            const exParamIndexToName = {
                0: "Hit Rate",              // Parameter ID 8
                1: "Evasion Rate",           // Parameter ID 9
                2: "Critical Hit Rate",      // Parameter ID 10
                3: "Critical Evasion Rate",  // Parameter ID 11
                4: "Magic Evasion Rate",     // Parameter ID 12
                5: "Magic Reflection Rate",  // Parameter ID 13
                6: "Counterattack Rate",      // Parameter ID 14
                7: "HP Regeneration Rate",   // Parameter ID 15
                8: "MP Regeneration Rate"    // Parameter ID 16
            };
            const exParamName = exParamIndexToName[trait.dataId];
            if (exParamName) {
                const percent = Math.round(trait.value * 100);
                traitInfo.description = percent >= 0 
                    ? `${exParamName} +${percent}%`
                    : `${exParamName} ${percent}%`;
            } else {
                // Unknown index - show both index and value
                const percent = Math.round(trait.value * 100);
                traitInfo.description = `Ex-Parameter ${trait.dataId} ${percent >= 0 ? '+' : ''}${percent}%`;
            }
        } else if (trait.code === 23) { // Sp-Parameter
            // Sp-Parameter traits are multiplicative (Special Parameters)
            // Sp-Parameter: dataId is array index (0-9), maps to parameter IDs 18-27
            // SOURCE: editor-screenshot (200552.png) - parameter IDs are 18-27
            // The game data uses 0-based indices, so we map: index 0 → param 18, index 1 → param 19, etc.
            const spParamIndexToName = {
                0: "Target Rate",            // Parameter ID 18
                1: "Guard Effectiveness",     // Parameter ID 19
                2: "Recovery Effectiveness", // Parameter ID 20
                3: "Pharmacology",           // Parameter ID 21
                4: "MP Cost Rate",          // Parameter ID 22
                // 5: TP Charge Rate - removed (TP not in database, would be Parameter ID 23)
                6: "Physical Damage Rate",   // Parameter ID 24
                7: "Magical Damage Rate",    // Parameter ID 25
                8: "Floor Damage Rate",      // Parameter ID 26
                9: "Experience Rate"         // Parameter ID 27
            };
            const spParamName = spParamIndexToName[trait.dataId];
            // Format as multiplier: value 2.0 = ×2.00, value 1.5 = ×1.50
            const multiplier = trait.value.toFixed(2);
            if (spParamName) {
                traitInfo.description = `${spParamName} ×${multiplier}`;
            } else {
                // Unknown index - show both index and value
                traitInfo.description = `Sp-Parameter ${trait.dataId} ×${multiplier}`;
            }
        } else if (trait.code === 31) { // Attack Element
            // dataId: element ID, value: not used by engine
            if (elements && trait.dataId >= 0 && trait.dataId < elements.length) {
                const elementName = elements[trait.dataId] || `Element ${trait.dataId}`;
                // Create cross-reference to element: [[ELEMENT:ID:NAME]]
                const elementRef = `[[ELEMENT:${trait.dataId}:${elementName}]]`;
                traitInfo.description = `Attack Element: ${elementRef}`;
            } else {
                traitInfo.description = `Attack Element (element ${trait.dataId || '?'})`;
            }
        } else if (trait.code === 32) { // Attack State
            // dataId: state ID, value: probability rate (0.0-1.0, where 1.0 = 100%)
            const state = statesData.find(s => s && s.id === trait.dataId);
            // Use state name if available, otherwise use "State #X" as fallback
            const stateName = state?.name && state.name.trim() !== '' 
                ? translateSimpleString(state.name) 
                : `State #${trait.dataId}`;
            const stateRef = `[[STATE:${trait.dataId}:${stateName}]]`;
            const chance = Math.round(trait.value * 100);
            traitInfo.description = `${chance}% chance to inflict ${stateRef}`;
        } else if (trait.code === 33) { // Attack Speed
            // Attack Speed is additive (flat addition to speed)
            // dataId: typically 0, value: flat speed addition (integer)
            const speedAdd = Math.round(trait.value);
            traitInfo.description = speedAdd >= 0 
                ? `Attack speed +${speedAdd}`
                : `Attack speed ${speedAdd}`;
        } else if (trait.code === 34) { // Attack Times+
            // dataId: typically 0, value: number of additional attacks
            const additionalAttacks = trait.value;
            traitInfo.description = additionalAttacks >= 0 
                ? `Attack times +${additionalAttacks}`
                : `Attack times ${additionalAttacks}`;
        } else if (trait.code === 41) { // Add Skill Type
            // dataId: skill type ID, value: typically 1
            const skillType = skillTypes[trait.dataId] || `Skill Type ${trait.dataId}`;
            traitInfo.description = `Add ${skillType} skill type (value: ${trait.value})`;
        } else if (trait.code === 42) { // Collapse Type
            // Collapse types: 0 = Normal, 1 = Instant, 2 = No Collapse
            const collapseTypes = {
                0: "Normal collapse",
                1: "Instant collapse",
                2: "No collapse animation"
            };
            const collapseType = collapseTypes[trait.dataId] || `Collapse type ${trait.dataId}`;
            traitInfo.description = collapseType;
        } else if (trait.code === 43) { // Add Skill
            // dataId: skill ID, value: typically 0
            if (skillsData) {
                const skill = skillsData.find(s => s && s.id === trait.dataId);
                const skillName = skill?.name ? translateSimpleString(skill.name) : "Unknown Skill";
                const skillRef = `[[SKILL:${trait.dataId}:${skillName}]]`;
                traitInfo.description = `Add ${skillRef}`;
            } else {
                traitInfo.description = `Add Skill (ID: ${trait.dataId})`;
            }
        } else if (trait.code === 44) { // Seal Skill
            // dataId: skill ID, value: typically 0
            if (skillsData) {
                const skill = skillsData.find(s => s && s.id === trait.dataId);
                const skillName = skill?.name ? translateSimpleString(skill.name) : "Unknown Skill";
                const skillRef = `[[SKILL:${trait.dataId}:${skillName}]]`;
                traitInfo.description = `Seal ${skillRef}`;
            } else {
                traitInfo.description = `Seal Skill (ID: ${trait.dataId})`;
            }
        } else if (trait.code === 51) { // Equip Weapon Type
            // dataId: weapon type ID, value: typically 1
            if (weaponTypes && trait.dataId >= 0 && trait.dataId < weaponTypes.length) {
                const weaponType = weaponTypes[trait.dataId] || `Weapon Type ${trait.dataId}`;
                traitInfo.description = `Equip ${weaponType}`;
            } else {
                traitInfo.description = `Equip Weapon Type ${trait.dataId}`;
            }
        } else if (trait.code === 52) { // Equip Armor Type
            // dataId: armor type ID, value: typically 1
            if (armorTypes && trait.dataId >= 0 && trait.dataId < armorTypes.length) {
                const armorType = armorTypes[trait.dataId] || `Armor Type ${trait.dataId}`;
                traitInfo.description = `Equip ${armorType}`;
            } else {
                traitInfo.description = `Equip Armor Type ${trait.dataId}`;
            }
        } else if (trait.code === 53) { // Fix Equip
            // dataId: equipment slot ID (0-4: Weapon, Shield, Head, Body, Accessory), value: typically 1
            const equipSlots = ["Weapon", "Shield", "Head", "Body", "Accessory"];
            const slotName = equipSlots[trait.dataId] || `Slot ${trait.dataId}`;
            traitInfo.description = `Fix ${slotName} equipment`;
        } else if (trait.code === 54) { // Seal Equip
            // dataId: equipment slot ID (0-4: Weapon, Shield, Head, Body, Accessory), value: typically 1
            const equipSlots = ["Weapon", "Shield", "Head", "Body", "Accessory"];
            const slotName = equipSlots[trait.dataId] || `Slot ${trait.dataId}`;
            traitInfo.description = `Seal ${slotName} equipment`;
        } else if (trait.code === 55) { // Slot Type
            // dataId: slot type ID, value: typically 1
            const slotType = equipTypes[trait.dataId] || `Slot Type ${trait.dataId}`;
            traitInfo.description = `Slot Type: ${slotType}`;
        } else if (trait.code === 61) { // Action Times+
            // Action Times+ is additive: actions_per_turn = 1 + value
            // dataId: typically 0, value: flat addition to action count (e.g., 1.0 = +1 action, 2.0 = +2 actions)
            const actionAdd = Math.round(trait.value);
            traitInfo.description = actionAdd >= 0 
                ? `Action count +${actionAdd}`
                : `Action count ${actionAdd}`;
        } else if (trait.code === 62) { // Special Flag
            // dataId: special flag ID, value: typically 1
            // Common flags: 0 = Auto Battle, 1 = Guard, 2 = Substitute, 3 = Preserve TP, 4 = Add State Type
            const specialFlags = {
                0: "Auto Battle",
                1: "Guard",
                2: "Substitute",
                3: "Preserve TP",
                4: "Add State Type"
            };
            const flagName = specialFlags[trait.dataId] || `Special Flag ${trait.dataId}`;
            traitInfo.description = flagName;
        } else if (trait.code === 63) { // Collapse Effect
            // dataId: collapse effect ID, value: typically 1
            // This is different from code 42 (Collapse Type) - this affects the visual effect
            const collapseEffects = {
                0: "Normal collapse effect",
                1: "Boss collapse effect",
                2: "Instant collapse effect"
            };
            const effectName = collapseEffects[trait.dataId] || `Collapse Effect ${trait.dataId}`;
            traitInfo.description = effectName;
        } else if (trait.code === 64) { // Party Ability
            // dataId: party ability ID, value: typically 1
            // Common abilities: 0 = Encounter Half, 1 = Encounter None, 2 = Cancel Surprise, 3 = Raid, 4 = Gold Double
            const partyAbilities = {
                0: "Encounter Half",
                1: "Encounter None",
                2: "Cancel Surprise",
                3: "Raid",
                4: "Gold Double"
            };
            const abilityName = partyAbilities[trait.dataId] || `Party Ability ${trait.dataId}`;
            traitInfo.description = abilityName;
        }
        
        // If no description was set, use the code name
        if (!traitInfo.description) {
            traitInfo.description = traitInfo.codeName;
        }
        
        return traitInfo;
    });
}

// Process states data
console.log('  Processing states...');
const processedStates = statesData
    .filter(state => state !== null) // Remove null entries
    .map(state => {
        let translated = translateNote(state.note, skillsData, statesData, 'state', state.id);
        
        // Resolve ID references in translated note
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'state', state.id, 'note');
        }
        
        // Process traits - map to readable descriptions
        const traits = processTraits(state.traits, statesData, skillsData, elements);
        
        // Resolve ID references in trait descriptions
        traits.forEach(trait => {
            if (trait.description) {
                trait.description = resolveAndLog(trait.description, idResolvers, 'state', state.id, 'trait');
                // Check for untranslated Japanese in trait descriptions
                if (containsJapanese(trait.description)) {
                    console.warn(`⚠️  Untranslated Japanese in state trait description (ID: ${state.id}, trait code ${trait.code}): "${trait.description.substring(0, 100)}..."`);
                }
            }
        });
        
        // Check for untranslated Japanese in state name and messages
        // Handle empty names - use fallback if name is empty
        let stateName = state.name ? translateSimpleString(state.name) : `State #${state.id}`;
        stateName = resolveAndLog(stateName, idResolvers, 'state', state.id, 'name');
        if (state.name && containsJapanese(stateName)) {
            console.warn(`⚠️  Untranslated Japanese in state name (ID: ${state.id}): "${stateName}"`);
        }
        
        const checkMessage = (msg, fieldName, id) => {
            let converted = translateSimpleString(msg);
            converted = resolveAndLog(converted, idResolvers, 'state', id, fieldName);
            if (containsJapanese(converted)) {
                console.warn(`⚠️  Untranslated Japanese in state ${fieldName} (ID: ${id}): "${converted.substring(0, 100)}..."`);
            }
            return converted;
        };
        
        // Build removal conditions description
        const removalConditions = [];
        if (state.removeAtBattleEnd) removalConditions.push("Removed at battle end");
        if (state.removeByDamage) removalConditions.push("Removed by damage");
        if (state.removeByRestriction) removalConditions.push("Removed by restriction");
        if (state.removeByWalking) removalConditions.push(`Removed after ${state.stepsToRemove} steps`);
        if (state.restriction > 0) {
            removalConditions.push(`Restriction: ${restrictionTypes[state.restriction] || "Unknown"}`);
        }
        
        return {
            id: state.id,
            name: stateName,
            japaneseName: containsJapanese(state.name) && state.name !== stateName ? state.name : undefined,
            iconIndex: state.iconIndex,
            message1: checkMessage(state.message1, 'message1', state.id),
            message2: checkMessage(state.message2, 'message2', state.id),
            message3: checkMessage(state.message3, 'message3', state.id),
            message4: checkMessage(state.message4, 'message4', state.id),
            minTurns: state.minTurns,
            maxTurns: state.maxTurns,
            duration: state.minTurns === state.maxTurns 
                ? `${state.minTurns} ${state.minTurns === 1 ? 'turn' : 'turns'}`
                : `${state.minTurns}-${state.maxTurns} turns`,
            priority: state.priority,
            autoRemovalTiming: {
                id: state.autoRemovalTiming,
                name: autoRemovalTimings[state.autoRemovalTiming] || "Unknown"
            },
            chanceByDamage: state.chanceByDamage,
            removalConditions: removalConditions,
            restriction: {
                id: state.restriction,
                name: restrictionTypes[state.restriction] || "None"
            },
            traits: traits,
            motion: state.motion,
            overlay: state.overlay,
            note: translated
        };
    });

// Process weapons data
console.log('  Processing weapons...');
const processedWeapons = weaponsData
    .filter(weapon => weapon !== null) // Remove null entries
    .filter(weapon => weapon.name && weapon.name.trim() !== '') // Remove nameless weapons
    .map(weapon => {
        const translated = translateNote(weapon.note, skillsData, statesData, 'weapon', weapon.id);
        
        // Resolve ID references in translated note
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'weapon', weapon.id, 'note');
        }
        
        // Process params array into readable format
        // Standard parameters (0-7), Extended parameters (8-16), Special parameters (18-27)
        const params = weapon.params || [];
        const paramBonuses = [];
        
        // Standard parameters (0-7)
        const standardParamNames = ["Max HP", "Max MP", "Attack", "Defense", "Magic Attack", "Magic Defense", "Agility", "Luck"];
        
        // Extended parameters (8-16) - SOURCE: editor-screenshot (200544.png)
        const extendedParamNames = {
            8: "Hit Rate",
            9: "Evasion Rate",
            10: "Critical Hit Rate",
            11: "Critical Evasion Rate",
            12: "Magic Evasion Rate",
            13: "Magic Reflection Rate",
            14: "Counterattack Rate",
            15: "HP Regeneration Rate",
            16: "MP Regeneration Rate"
        };
        
        // Special parameters (18-27) - SOURCE: editor-screenshot (200552.png)
        const specialParamNames = {
            18: "Target Rate",
            19: "Guard Effectiveness",
            20: "Recovery Effectiveness",
            21: "Pharmacology",
            22: "MP Cost Rate",
            24: "Physical Damage Rate",
            25: "Magical Damage Rate",
            26: "Floor Damage Rate",
            27: "Experience Rate"
        };
        
        params.forEach((value, index) => {
            if (value !== 0) {
                let paramName;
                if (index >= 0 && index <= 7) {
                    paramName = standardParamNames[index];
                } else if (extendedParamNames[index]) {
                    paramName = extendedParamNames[index];
                } else if (specialParamNames[index]) {
                    paramName = specialParamNames[index];
                } else {
                    paramName = `Unknown Parameter ${index}`;
                }
                paramBonuses.push({
                    name: paramName,
                    value: value
                });
            }
        });
        
        // Process traits using the same logic as states
        // Filter out trait code 31 with value 0 (normal attacks disabled) - this is standard for weapons
        const filteredWeaponTraits = (weapon.traits || []).filter(trait => 
            !(trait.code === 31 && trait.value === 0)
        );
        const traits = processTraits(filteredWeaponTraits, statesData, skillsData, elements);
        
        // Resolve ID references in trait descriptions
        traits.forEach(trait => {
            if (trait.description) {
                trait.description = resolveAndLog(trait.description, idResolvers, 'weapon', weapon.id, 'trait');
                // Check for untranslated Japanese in trait descriptions
                if (containsJapanese(trait.description)) {
                    console.warn(`⚠️  Untranslated Japanese in weapon trait description (ID: ${weapon.id}, trait code ${trait.code}): "${trait.description.substring(0, 100)}..."`);
                }
            }
        });
        
        // Check for untranslated Japanese in weapon name and description
        let weaponName = translateSimpleString(weapon.name);
        let weaponDescription = translateSimpleString(weapon.description);
        
        // Resolve ID references
        weaponName = resolveAndLog(weaponName, idResolvers, 'weapon', weapon.id, 'name');
        weaponDescription = resolveAndLog(weaponDescription, idResolvers, 'weapon', weapon.id, 'description');
        
        if (containsJapanese(weaponName)) {
            console.warn(`⚠️  Untranslated Japanese in weapon name (ID: ${weapon.id}): "${weaponName}"`);
        }
        if (containsJapanese(weaponDescription)) {
            console.warn(`⚠️  Untranslated Japanese in weapon description (ID: ${weapon.id}): "${weaponDescription.substring(0, 100)}..."`);
        }
        
        return {
            id: weapon.id,
            name: weaponName,
            description: weaponDescription,
            japaneseName: containsJapanese(weapon.name) && weapon.name !== weaponName ? weapon.name : undefined,
            japaneseDescription: containsJapanese(weapon.description) && weapon.description !== weaponDescription ? weapon.description : undefined,
            iconIndex: weapon.iconIndex,
            price: weapon.price,
            wtypeId: weapon.wtypeId,
            weaponType: {
                id: weapon.wtypeId,
                name: weaponTypes[weapon.wtypeId] || "Unknown"
            },
            etypeId: weapon.etypeId,
            params: paramBonuses,
            traits: traits,
            note: translated
        };
    });

// Process armors data
console.log('  Processing armors...');
const processedArmors = armorsData
    .filter(armor => armor !== null) // Remove null entries
    .filter(armor => armor.name && armor.name.trim() !== '') // Remove nameless armors
    .map(armor => {
        const translated = translateNote(armor.note, skillsData, statesData, 'armor', armor.id);
        
        // Resolve ID references in translated note
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'armor', armor.id, 'note');
        }
        
        // Process params array into readable format
        // Standard parameters (0-7), Extended parameters (8-16), Special parameters (18-27)
        const params = armor.params || [];
        const paramBonuses = [];
        
        // Standard parameters (0-7)
        const standardParamNames = ["Max HP", "Max MP", "Attack", "Defense", "Magic Attack", "Magic Defense", "Agility", "Luck"];
        
        // Extended parameters (8-16) - SOURCE: editor-screenshot (200544.png)
        const extendedParamNames = {
            8: "Hit Rate",
            9: "Evasion Rate",
            10: "Critical Hit Rate",
            11: "Critical Evasion Rate",
            12: "Magic Evasion Rate",
            13: "Magic Reflection Rate",
            14: "Counterattack Rate",
            15: "HP Regeneration Rate",
            16: "MP Regeneration Rate"
        };
        
        // Special parameters (18-27) - SOURCE: editor-screenshot (200552.png)
        const specialParamNames = {
            18: "Target Rate",
            19: "Guard Effectiveness",
            20: "Recovery Effectiveness",
            21: "Pharmacology",
            22: "MP Cost Rate",
            24: "Physical Damage Rate",
            25: "Magical Damage Rate",
            26: "Floor Damage Rate",
            27: "Experience Rate"
        };
        
        params.forEach((value, index) => {
            if (value !== 0) {
                let paramName;
                if (index >= 0 && index <= 7) {
                    paramName = standardParamNames[index];
                } else if (extendedParamNames[index]) {
                    paramName = extendedParamNames[index];
                } else if (specialParamNames[index]) {
                    paramName = specialParamNames[index];
                } else {
                    paramName = `Unknown Parameter ${index}`;
                }
                paramBonuses.push({
                    name: paramName,
                    value: value
                });
            }
        });
        
        // Process traits using the same logic as weapons/states
        const traits = processTraits(armor.traits || [], statesData, skillsData, elements);
        
        // Resolve ID references in trait descriptions
        traits.forEach(trait => {
            if (trait.description) {
                trait.description = resolveAndLog(trait.description, idResolvers, 'armor', armor.id, 'trait');
                // Check for untranslated Japanese in trait descriptions
                if (containsJapanese(trait.description)) {
                    console.warn(`⚠️  Untranslated Japanese in armor trait description (ID: ${armor.id}, trait code ${trait.code}): "${trait.description.substring(0, 100)}..."`);
                }
            }
        });
        
        // Check for untranslated Japanese in armor name and description
        let armorName = translateSimpleString(armor.name);
        let armorDescription = translateSimpleString(armor.description);
        
        // Resolve ID references
        armorName = resolveAndLog(armorName, idResolvers, 'armor', armor.id, 'name');
        armorDescription = resolveAndLog(armorDescription, idResolvers, 'armor', armor.id, 'description');
        
        if (containsJapanese(armorName)) {
            console.warn(`⚠️  Untranslated Japanese in armor name (ID: ${armor.id}): "${armorName}"`);
        }
        if (containsJapanese(armorDescription)) {
            console.warn(`⚠️  Untranslated Japanese in armor description (ID: ${armor.id}): "${armorDescription.substring(0, 100)}..."`);
        }
        
        return {
            id: armor.id,
            name: armorName,
            description: armorDescription,
            japaneseName: containsJapanese(armor.name) && armor.name !== armorName ? armor.name : undefined,
            japaneseDescription: containsJapanese(armor.description) && armor.description !== armorDescription ? armor.description : undefined,
            iconIndex: armor.iconIndex,
            price: armor.price,
            atypeId: armor.atypeId,
            armorType: {
                id: armor.atypeId,
                name: armorTypes[armor.atypeId] || "Unknown"
            },
            etypeId: armor.etypeId,
            equipSlot: {
                id: armor.etypeId,
                name: equipTypes[armor.etypeId] || "Unknown"
            },
            params: paramBonuses,
            traits: traits,
            note: translated
        };
    });

// Process enemies data
console.log('  Processing enemies...');
const processedEnemies = enemiesData
    .filter(enemy => enemy !== null) // Remove null entries
    .filter(enemy => enemy.name && enemy.name.trim() !== '') // Remove nameless enemies
    .map(enemy => {
        const translated = translateNote(enemy.note, skillsData, statesData, 'enemy', enemy.id);
        
        // Resolve ID references in translated note
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'enemy', enemy.id, 'note');
        }
        
        // Process params array into base stats
        const params = enemy.params || [];
        const paramNames = ["Max HP", "Max MP", "Attack", "Defense", "Magic Attack", "Magic Defense", "Agility", "Luck"];
        const baseStats = {};
        params.forEach((value, index) => {
            baseStats[paramNames[index] || `Unknown Parameter ${index}`] = value;
        });
        
        // Process traits using the same logic as states
        const traits = processTraits(enemy.traits || [], statesData, skillsData, elements);
        
        // Resolve ID references in trait descriptions
        traits.forEach(trait => {
            if (trait.description) {
                trait.description = resolveAndLog(trait.description, idResolvers, 'enemy', enemy.id, 'trait');
                // Check for untranslated Japanese in trait descriptions
                if (containsJapanese(trait.description)) {
                    console.warn(`⚠️  Untranslated Japanese in enemy trait description (ID: ${enemy.id}, trait code ${trait.code}): "${trait.description.substring(0, 100)}..."`);
                }
            }
        });
        
        // Process actions array: resolve skillId to skill names and format conditions
        const actions = (enemy.actions || []).map(action => {
            const skill = skillsData.find(s => s && s.id === action.skillId);
            const rawName = skill && skill.name ? skill.name : `Skill #${action.skillId}`;
            const skillName = translateSimpleString(rawName);
            // Insert cross-reference marker directly
            const skillRef = `[[SKILL:${action.skillId}:${skillName}]]`;
            
            // Format condition based on conditionType
            let conditionText = '';
            const conditionType = action.conditionType || 0;
            const param1 = action.conditionParam1 || 0;
            const param2 = action.conditionParam2 || 0;
            
            if (conditionType === 0) {
                // Always
                conditionText = 'Always';
            } else if (conditionType === 1) {
                // Turn No.: A + B * X
                if (param1 === 0 && param2 === 0) {
                    // Turn 0 is special (before command entry) - show 5 examples
                    const exampleTurns = Array(5).fill(0);
                    conditionText = `Turn 0 (before command entry) (e.g.: Turns ${exampleTurns.join(', ')})`;
                } else if (param2 === 0) {
                    // Single turn - show 5 examples (all the same turn since condition only applies on this turn)
                    const exampleTurns = Array(5).fill(param1);
                    conditionText = `Turn ${param1} (e.g.: Turns ${exampleTurns.join(', ')})`;
                } else {
                    // Pattern: A + B * X - calculate first 5 turns
                    const exampleTurns = [];
                    for (let x = 0; x < 5; x++) {
                        const turn = param1 + param2 * x;
                        exampleTurns.push(turn);
                    }
                    conditionText = `Turn ${param1} + ${param2} * X (e.g.: Turns ${exampleTurns.join(', ')})`;
                }
            } else if (conditionType === 2) {
                // HP: min% ~ max%
                // param2 might be stored as decimal (0.5 = 50%) or as integer (50 = 50%)
                const maxPercent = param2 < 1 ? Math.round(param2 * 100) : param2;
                if (param1 === 0 && maxPercent === 100) {
                    conditionText = 'HP: 0% ~ 100%';
                } else if (param1 === maxPercent) {
                    conditionText = `HP: ${param1}%`;
                } else {
                    conditionText = `HP: ${param1}% ~ ${maxPercent}%`;
                }
            } else if (conditionType === 3) {
                // MP: min% ~ max%
                // param2 might be stored as decimal (0.5 = 50%) or as integer (50 = 50%)
                const maxPercent = param2 < 1 ? Math.round(param2 * 100) : param2;
                if (param1 === 0 && maxPercent === 100) {
                    conditionText = 'MP: 0% ~ 100%';
                } else if (param1 === maxPercent) {
                    conditionText = `MP: ${param1}%`;
                } else {
                    conditionText = `MP: ${param1}% ~ ${maxPercent}%`;
                }
            } else if (conditionType === 4) {
                // State: resolve state ID to name
                const state = statesData.find(s => s && s.id === param1);
                const rawName = state && state.name ? state.name : `State #${param1}`;
                const stateName = translateSimpleString(rawName);
                conditionText = `State: [[STATE:${param1}:${stateName}]]`;
            } else if (conditionType === 5) {
                // Party Level: level or above
                conditionText = `Party Level: ${param1} or Above`;
            } else if (conditionType === 6) {
                // Switch: switch ID (we don't have switch names, so show ID)
                conditionText = `Switch: #${param1} is ON`;
            } else {
                // Unknown condition type
                conditionText = `Unknown Condition (Type: ${conditionType}, Params: ${param1}, ${param2})`;
            }
            
            return {
                skillId: action.skillId,
                skillName: skillRef,
                rating: action.rating,
                conditionType: action.conditionType,
                conditionParam1: action.conditionParam1,
                conditionParam2: action.conditionParam2,
                conditionText: conditionText
            };
        });
        
        // Process dropItems array: resolve IDs based on kind
        const dropItems = (enemy.dropItems || []).map(drop => {
            let itemName = "Unknown";
            let itemRef = itemName;
            if (drop.kind === 0) {
                // Gold - keep as plain text (no cross-reference)
                itemName = `${drop.dataId} Gold`;
                itemRef = itemName;
            } else if (drop.kind === 1) {
                // Item
                const item = itemsData.find(i => i && i.id === drop.dataId);
                itemName = item && item.name ? item.name : `Item #${drop.dataId}`;
                // Insert cross-reference marker directly
                itemRef = `[[ITEM:${drop.dataId}:${itemName}]]`;
            } else if (drop.kind === 2) {
                // Weapon
                const weapon = weaponsData.find(w => w && w.id === drop.dataId);
                itemName = weapon && weapon.name ? weapon.name : `Weapon #${drop.dataId}`;
                // Insert cross-reference marker directly
                itemRef = `[[WEAPON:${drop.dataId}:${itemName}]]`;
            } else if (drop.kind === 3) {
                // Armor
                const armor = armorsData.find(a => a && a.id === drop.dataId);
                itemName = armor && armor.name ? armor.name : `Armor #${drop.dataId}`;
                // Insert cross-reference marker directly
                itemRef = `[[ARMOR:${drop.dataId}:${itemName}]]`;
            }
            return {
                kind: drop.kind,
                kindName: drop.kind === 0 ? "Gold" : drop.kind === 1 ? "Item" : drop.kind === 2 ? "Weapon" : "Armor",
                dataId: drop.dataId,
                name: itemRef,
                denominator: drop.denominator
            };
        });
        
        // Check for untranslated Japanese in enemy name
        let enemyName = translateSimpleString(enemy.name);
        
        // Resolve ID references
        enemyName = resolveAndLog(enemyName, idResolvers, 'enemy', enemy.id, 'name');
        
        if (containsJapanese(enemyName)) {
            console.warn(`⚠️  Untranslated Japanese in enemy name (ID: ${enemy.id}): "${enemyName}"`);
        }
        
        return {
            id: enemy.id,
            name: enemyName,
            japaneseName: containsJapanese(enemy.name) && enemy.name !== enemyName ? enemy.name : undefined,
            iconIndex: enemy.iconIndex || 0,
            battlerName: enemy.battlerName,
            baseStats: baseStats,
            traits: traits,
            actions: actions,
            dropItems: dropItems,
            exp: enemy.exp,
            gold: enemy.gold,
            note: translated
        };
    });

// Process items data
console.log('  Processing items...');
const processedItems = itemsData
    .filter(item => item !== null) // Remove null entries
    .filter(item => item.name && item.name.trim() !== '') // Remove nameless items
    .map(item => {
        const translated = translateNote(item.note, skillsData, statesData, 'item', item.id);
        
        // Resolve ID references in translated note
        if (translated.english) {
            translated.english = resolveAndLog(translated.english, idResolvers, 'item', item.id, 'note');
        }
        
        // Process effects array: similar to traits but with value1/value2 format
        // CRITICAL: Always preserve original raw values (dataId, value1, value2) from JSON file
        // These are needed for "Show Original Data" feature - DO NOT remove them
        const effects = (item.effects || []).map(effect => {
            const effectInfo = {
                code: effect.code,
                codeName: effectCodes[effect.code] || `Unknown Effect`,
                dataId: effect.dataId,
                value1: effect.value1,
                value2: effect.value2,
                description: ""
            };
            
            // Resolve state IDs where applicable (code 21 for states)
            if (effect.code === 21) {
                const state = statesData.find(s => s && s.id === effect.dataId);
                const rawName = state && state.name ? state.name : `State #${effect.dataId}`;
                const stateName = translateSimpleString(rawName);
                const chance = Math.round(effect.value1 * 100);
                effectInfo.stateName = stateName;
                effectInfo.chance = chance;
                // Insert cross-reference marker directly
                const stateRef = `[[STATE:${effect.dataId}:${stateName}]]`;
                effectInfo.description = chance < 100 
                    ? `${chance}% chance to inflict ${stateRef}`
                    : `Inflict ${stateRef}`;
            } else if (effect.code === 22) {
                // Remove State
                const state = statesData.find(s => s && s.id === effect.dataId);
                const rawName = state && state.name ? state.name : `State #${effect.dataId}`;
                const stateName = translateSimpleString(rawName);
                effectInfo.stateName = stateName;
                // Insert cross-reference marker directly
                const stateRef = `[[STATE:${effect.dataId}:${stateName}]]`;
                effectInfo.description = `Remove ${stateRef}`;
            } else if (effect.code === 31 || effect.code === 32) {
                const paramName = getBuffParameterName(effect.dataId);
                const { turns, label } = getTurnInfo(effect.value1);
                effectInfo.parameter = paramName;
                effectInfo.turns = turns;
                effectInfo.description = effect.code === 31
                    ? `Increase ${paramName} for ${label}`
                    : `Decrease ${paramName} for ${label}`;
            } else if (effect.code === 33 || effect.code === 34) {
                const paramName = getBuffParameterName(effect.dataId);
                effectInfo.parameter = paramName;
                effectInfo.description = effect.code === 33
                    ? `Remove ${paramName} increase`
                    : `Remove ${paramName} decrease`;
            } else if (effect.code === 42) {
                const paramName = getBuffParameterName(effect.dataId);
                const amount = Math.round(effect.value1 ?? 0);
                const action = amount >= 0 ? 'Increase' : 'Decrease';
                effectInfo.parameter = paramName;
                effectInfo.amount = amount;
                effectInfo.description = `${action} ${paramName} permanently by ${Math.abs(amount)}`;
            } else if (effect.code === 11) { // Recover HP (can be negative for drain)
                const percent = Math.round(effect.value1 * 100);
                const flat = Math.round(effect.value2);
                effectInfo.percent = percent;
                effectInfo.flat = flat;
                
                // Determine if this is recovery or drain
                const isRecovery = percent > 0 || flat > 0;
                const action = isRecovery ? "Recover" : "Drain";
                const absPercent = Math.abs(percent);
                const absFlat = Math.abs(flat);
                
                if (absPercent > 0 && absFlat > 0) {
                    effectInfo.description = `${action} ${absPercent}% + ${absFlat} HP`;
                } else if (absPercent > 0) {
                    effectInfo.description = `${action} ${absPercent}% HP`;
                } else if (absFlat > 0) {
                    effectInfo.description = `${action} ${absFlat} HP`;
                }
            } else if (effect.code === 12) { // Recover MP (can be negative for drain)
                const percent = Math.round(effect.value1 * 100);
                const flat = Math.round(effect.value2);
                effectInfo.percent = percent;
                effectInfo.flat = flat;
                
                // Determine if this is recovery or drain
                const isRecovery = percent > 0 || flat > 0;
                const action = isRecovery ? "Recover" : "Drain";
                const absPercent = Math.abs(percent);
                const absFlat = Math.abs(flat);
                
                if (absPercent > 0 && absFlat > 0) {
                    effectInfo.description = `${action} ${absPercent}% + ${absFlat} MP`;
                } else if (absPercent > 0) {
                    effectInfo.description = `${action} ${absPercent}% MP`;
                } else if (absFlat > 0) {
                    effectInfo.description = `${action} ${absFlat} MP`;
                }
            } else if (effect.code === 41) {
                effectInfo.description = specialEffectDescriptions[effect.dataId] || "Special Effect";
            } else if (effect.code === 43) {
                // Learn Skill
                const skill = skillsData.find(s => s && s.id === effect.dataId);
                const rawName = skill && skill.name ? skill.name : `Skill #${effect.dataId}`;
                const skillName = translateSimpleString(rawName);
                effectInfo.skillName = skillName;
                // Insert cross-reference marker directly
                const skillRef = `[[SKILL:${effect.dataId}:${skillName}]]`;
                effectInfo.description = `Learn ${skillRef}`;
            } else if (effect.code === 44) {
                // Common Event
                const commonEvent = commonEventsData.find(ce => ce && ce.id === effect.dataId);
                let commonEventName = commonEvent && commonEvent.name ? commonEvent.name : `Common Event #${effect.dataId}`;
                // Store original Japanese name before translation
                const originalJapaneseName = commonEvent && commonEvent.name && containsJapanese(commonEvent.name) && commonEventTranslations[commonEventName] ? commonEvent.name : null;
                // Translate common event name if translation exists
                if (commonEventTranslations[commonEventName]) {
                    commonEventName = commonEventTranslations[commonEventName];
                }
                effectInfo.commonEventName = commonEventName;
                if (originalJapaneseName) {
                    effectInfo.originalJapaneseName = originalJapaneseName;
                    // Store Japanese version of description
                    const japaneseCommonEventRef = `[[COMMONEVENT:${effect.dataId}:${originalJapaneseName}]]`;
                    effectInfo.descriptionJapanese = `Triggers ${japaneseCommonEventRef}`;
                }
                // Insert cross-reference marker directly
                const commonEventRef = `[[COMMONEVENT:${effect.dataId}:${commonEventName}]]`;
                effectInfo.description = `Triggers ${commonEventRef}`;
            } else {
                effectInfo.description = `Effect code ${effect.code}, data ${effect.dataId}, value ${effect.value1}`;
            }
            
            return effectInfo;
        });
        
        // Process damage object if present
        let damageInfo = null;
        if (item.damage && item.damage.type !== 0) {
            const elementName = item.damage.elementId >= 0 && item.damage.elementId < elements.length 
                ? elements[item.damage.elementId] 
                : "Unknown";
            // Create cross-reference for actual elements: [[ELEMENT:ID:NAME]]
            // Only create cross-reference if elementId is valid (> 0)
            const element = item.damage.elementId > 0 
                ? `[[ELEMENT:${item.damage.elementId}:${elementName}]]`
                : elementName;
            damageInfo = {
                type: damageTypes[item.damage.type] || "Unknown",
                elementId: item.damage.elementId,
                element: element,
                formula: item.damage.formula,
                variance: item.damage.variance,
                critical: item.damage.critical
            };
        }
        
        // Translate item name and description
        let itemName = translateSimpleString(item.name);
        let itemDescription = translateSimpleString(item.description);
        
        // Resolve ID references
        itemName = resolveAndLog(itemName, idResolvers, 'item', item.id, 'name');
        itemDescription = resolveAndLog(itemDescription, idResolvers, 'item', item.id, 'description');
        
        // Resolve ID references in effect descriptions
        effects.forEach(effect => {
            if (effect.description) {
                effect.description = resolveAndLog(effect.description, idResolvers, 'item', item.id, 'effect');
                // Check for untranslated Japanese in effect descriptions
                if (containsJapanese(effect.description)) {
                    console.warn(`⚠️  Untranslated Japanese in item effect description (ID: ${item.id}, effect code ${effect.code}): "${effect.description.substring(0, 100)}..."`);
                }
            }
            if (effect.descriptionJapanese) {
                effect.descriptionJapanese = resolveAndLog(effect.descriptionJapanese, idResolvers, 'item', item.id, 'effect');
            }
        });
        
        if (containsJapanese(itemName)) {
            console.warn(`⚠️  Untranslated Japanese in item name (ID: ${item.id}): "${itemName}"`);
        }
        if (containsJapanese(itemDescription)) {
            console.warn(`⚠️  Untranslated Japanese in item description (ID: ${item.id}): "${itemDescription.substring(0, 100)}..."`);
        }
        
        return {
            id: item.id,
            name: itemName,
            description: itemDescription,
            japaneseName: containsJapanese(item.name) && item.name !== itemName ? item.name : undefined,
            japaneseDescription: containsJapanese(item.description) && item.description !== itemDescription ? item.description : undefined,
            iconIndex: item.iconIndex,
            price: item.price,
            itypeId: item.itypeId,
            consumable: item.consumable,
            effects: effects,
            damage: damageInfo,
            occasion: item.occasion,
            occasionName: occasionTypes[item.occasion] || "Unknown",
            scope: item.scope,
            scopeName: scopeTypes[item.scope] || "Unknown",
            hitType: item.hitType,
            hitTypeName: hitTypes[item.hitType] || "Unknown",
            successRate: item.successRate,
            note: translated
        };
    });

// Process elements with cross-references
function processElements(systemData, processedSkills, processedItems, processedWeapons, processedArmors, processedStates, processedEnemies, elementTranslations, elementIconMap) {
    const rawElements = systemData.elements || [];
    const processedElements = [];
    
    rawElements.forEach((rawElement, index) => {
        const japaneseName = rawElement || "";
        // Special handling for Element #6 (Water) - empty in Japanese but named Water
        const isEmpty = index === 6 ? false : (!japaneseName || japaneseName.trim() === "");
        // Special handling for Element #6 (Water) - empty in Japanese but has English name
        const englishName = index === 6 ? "Water" : (translateSimpleString(japaneseName) || "");
        
        // Find skills using this element
        // Skills have damage.element.id which equals skill.damage.elementId
        const skillsUsingElement = processedSkills
            .filter(skill => {
                if (!skill.damage || !skill.damage.element) return false;
                const elementId = skill.damage.element.id;
                // Exclude -1 (Normal Attack) and 0 (None), only include actual element IDs
                return elementId === index && elementId > 0;
            })
            .map(skill => ({
                id: skill.id,
                name: skill.name,
                reference: `[[SKILL:${skill.id}:${skill.name}]]`
            }));
        
        // Find items using this element
        // Items have damage.elementId directly
        const itemsUsingElement = processedItems
            .filter(item => {
                if (!item.damage) return false;
                const elementId = item.damage.elementId;
                // Exclude -1 and 0, only include actual element IDs
                return elementId === index && elementId > 0;
            })
            .map(item => ({
                id: item.id,
                name: item.name,
                reference: `[[ITEM:${item.id}:${item.name}]]`
            }));
        
        // Find element rate modifiers (Code 11: Element Rate)
        const elementRateModifiers = [];
        
        // From weapons
        processedWeapons.forEach(weapon => {
            const elementRateTraits = (weapon.traits || []).filter(trait => 
                trait.code === 11 && trait.dataId === index
            );
            elementRateTraits.forEach(trait => {
                const rate = trait.value;
                const multiplier = rate.toFixed(2);
                // Use plain element name instead of cross-reference (avoid self-reference)
                elementRateModifiers.push({
                    sourceType: 'weapon',
                    sourceId: weapon.id,
                    sourceName: weapon.name,
                    reference: `[[WEAPON:${weapon.id}:${weapon.name}]]`,
                    rate: rate,
                    ratePercent: Math.round(rate * 100),
                    description: `${englishName} damage rate: ×${multiplier}`
                });
            });
        });
        
        // From armors
        processedArmors.forEach(armor => {
            const elementRateTraits = (armor.traits || []).filter(trait => 
                trait.code === 11 && trait.dataId === index
            );
            elementRateTraits.forEach(trait => {
                const rate = trait.value;
                const multiplier = rate.toFixed(2);
                // Use plain element name instead of cross-reference (avoid self-reference)
                elementRateModifiers.push({
                    sourceType: 'armor',
                    sourceId: armor.id,
                    sourceName: armor.name,
                    reference: `[[ARMOR:${armor.id}:${armor.name}]]`,
                    rate: rate,
                    ratePercent: Math.round(rate * 100),
                    description: `${englishName} damage rate: ×${multiplier}`
                });
            });
        });
        
        // From states
        processedStates.forEach(state => {
            const elementRateTraits = (state.traits || []).filter(trait => 
                trait.code === 11 && trait.dataId === index
            );
            elementRateTraits.forEach(trait => {
                const rate = trait.value;
                const multiplier = rate.toFixed(2);
                // Use plain element name instead of cross-reference (avoid self-reference)
                elementRateModifiers.push({
                    sourceType: 'state',
                    sourceId: state.id,
                    sourceName: state.name,
                    reference: `[[STATE:${state.id}:${state.name}]]`,
                    rate: rate,
                    ratePercent: Math.round(rate * 100),
                    description: `${englishName} damage rate: ×${multiplier}`
                });
            });
        });
        
        // From enemies
        processedEnemies.forEach(enemy => {
            const elementRateTraits = (enemy.traits || []).filter(trait => 
                trait.code === 11 && trait.dataId === index
            );
            elementRateTraits.forEach(trait => {
                const rate = trait.value;
                const multiplier = rate.toFixed(2);
                // Use plain element name instead of cross-reference (avoid self-reference)
                elementRateModifiers.push({
                    sourceType: 'enemy',
                    sourceId: enemy.id,
                    sourceName: enemy.name,
                    reference: `[[ENEMY:${enemy.id}:${enemy.name}]]`,
                    rate: rate,
                    ratePercent: Math.round(rate * 100),
                    description: `${englishName} damage rate: ×${multiplier}`
                });
            });
        });
        
        // Find attack element additions (Code 31: Attack Element)
        const attackElementAdditions = [];
        
        // From weapons
        processedWeapons.forEach(weapon => {
            const attackElementTraits = (weapon.traits || []).filter(trait => 
                trait.code === 31 && trait.dataId === index
            );
            attackElementTraits.forEach(trait => {
                // Use plain element name instead of cross-reference (avoid self-reference)
                attackElementAdditions.push({
                    sourceType: 'weapon',
                    sourceId: weapon.id,
                    sourceName: weapon.name,
                    reference: `[[WEAPON:${weapon.id}:${weapon.name}]]`,
                    description: `Attack Element: ${englishName}`
                });
            });
        });
        
        // From armors
        processedArmors.forEach(armor => {
            const attackElementTraits = (armor.traits || []).filter(trait => 
                trait.code === 31 && trait.dataId === index
            );
            attackElementTraits.forEach(trait => {
                // Use plain element name instead of cross-reference (avoid self-reference)
                attackElementAdditions.push({
                    sourceType: 'armor',
                    sourceId: armor.id,
                    sourceName: armor.name,
                    reference: `[[ARMOR:${armor.id}:${armor.name}]]`,
                    description: `Attack Element: ${englishName}`
                });
            });
        });
        
        // From states
        processedStates.forEach(state => {
            const attackElementTraits = (state.traits || []).filter(trait => 
                trait.code === 31 && trait.dataId === index
            );
            attackElementTraits.forEach(trait => {
                // Use plain element name instead of cross-reference (avoid self-reference)
                attackElementAdditions.push({
                    sourceType: 'state',
                    sourceId: state.id,
                    sourceName: state.name,
                    reference: `[[STATE:${state.id}:${state.name}]]`,
                    description: `Attack Element: ${englishName}`
                });
            });
        });
        
        // From enemies (rare, but possible)
        processedEnemies.forEach(enemy => {
            const attackElementTraits = (enemy.traits || []).filter(trait => 
                trait.code === 31 && trait.dataId === index
            );
            attackElementTraits.forEach(trait => {
                // Use plain element name instead of cross-reference (avoid self-reference)
                attackElementAdditions.push({
                    sourceType: 'enemy',
                    sourceId: enemy.id,
                    sourceName: enemy.name,
                    reference: `[[ENEMY:${enemy.id}:${enemy.name}]]`,
                    description: `Attack Element: ${englishName}`
                });
            });
        });
        
        // Only include elements that have names or are referenced
        if (!isEmpty || skillsUsingElement.length > 0 || itemsUsingElement.length > 0 || 
            elementRateModifiers.length > 0 || attackElementAdditions.length > 0) {
            processedElements.push({
                id: index,
                japaneseName: containsJapanese(japaneseName) ? japaneseName : "",
                englishName: englishName,
                isEmpty: isEmpty,
                iconIndex: elementIconMap[index] || 0, // Use mapped icon or default to 0
                skillsUsingElement: skillsUsingElement,
                itemsUsingElement: itemsUsingElement,
                elementRateModifiers: elementRateModifiers,
                attackElementAdditions: attackElementAdditions,
                totalReferences: skillsUsingElement.length + itemsUsingElement.length + 
                                elementRateModifiers.length + attackElementAdditions.length
            });
        }
    });
    
    return processedElements;
}

const processedElements = processElements(
    systemData,
    processedSkills,
    processedItems,
    processedWeapons,
    processedArmors,
    processedStates,
    processedEnemies,
    elementTranslations,
    elementIconMap
);

// Create output object
const output = {
    skills: processedSkills,
    states: processedStates,
    weapons: processedWeapons,
    armors: processedArmors,
    enemies: processedEnemies,
    items: processedItems,
    elements: processedElements,
    metadata: {
        totalSkills: processedSkills.length,
        totalStates: processedStates.length,
        totalWeapons: processedWeapons.length,
        totalArmors: processedArmors.length,
        totalEnemies: processedEnemies.length,
        totalItems: processedItems.length,
        totalElements: processedElements.length,
        elements: elements,
        weaponTypes: weaponTypes,
        armorTypes: armorTypes,
        skillTypes: skillTypes,
        generated: new Date().toISOString()
    }
};

// Automatic Cross-Reference Detection System
// This system detects any dataId that matches an entity ID but doesn't have a cross-reference marker
function detectMissingCrossReferences(allData, processedData) {
    const issues = [];
    
    // Build ID lookup maps for all entity types
    const idMaps = {
        skills: new Set(),
        states: new Set(),
        weapons: new Set(),
        armors: new Set(),
        items: new Set(),
        enemies: new Set()
    };
    
    // Populate ID maps from raw data
    allData.skills.forEach(s => { if (s && s.id) idMaps.skills.add(s.id); });
    allData.states.forEach(s => { if (s && s.id) idMaps.states.add(s.id); });
    allData.weapons.forEach(w => { if (w && w.id) idMaps.weapons.add(w.id); });
    allData.armors.forEach(a => { if (a && a.id) idMaps.armors.add(a.id); });
    allData.items.forEach(i => { if (i && i.id) idMaps.items.add(i.id); });
    allData.enemies.forEach(e => { if (e && e.id) idMaps.enemies.add(e.id); });
    
    // Helper to get entity name by type and ID
    const getEntityName = (type, id) => {
        const data = allData[type];
        if (!data) return null;
        const entity = data.find(e => e && e.id === id);
        return entity && entity.name ? entity.name : null;
    };
    
    // Helper to check if a description contains a cross-reference marker for a given ID
    const hasCrossReference = (description, type, id) => {
        if (!description || typeof description !== 'string') return false;
        const markerPattern = new RegExp(`\\[\\[${type}:${id}:`, 'g');
        return markerPattern.test(description);
    };
    
    // Helper to determine target type from dataId
    const findTargetType = (dataId) => {
        const types = [];
        if (idMaps.skills.has(dataId)) types.push({ type: 'SKILL', name: getEntityName('skills', dataId) });
        if (idMaps.states.has(dataId)) types.push({ type: 'STATE', name: getEntityName('states', dataId) });
        if (idMaps.weapons.has(dataId)) types.push({ type: 'WEAPON', name: getEntityName('weapons', dataId) });
        if (idMaps.armors.has(dataId)) types.push({ type: 'ARMOR', name: getEntityName('armors', dataId) });
        if (idMaps.items.has(dataId)) types.push({ type: 'ITEM', name: getEntityName('items', dataId) });
        if (idMaps.enemies.has(dataId)) types.push({ type: 'ENEMY', name: getEntityName('enemies', dataId) });
        return types;
    };
    
    // Scan Skills effects
    // Only check effect codes that reference entities: 21 (Add State), 22 (Remove State), 43 (Learn Skill)
    allData.skills.forEach(skill => {
        if (!skill || !skill.effects) return;
        skill.effects.forEach((effect, index) => {
            if (!effect || effect.dataId === undefined || effect.dataId === 0) return;
            // Only check codes that reference entities
            if (effect.code !== 21 && effect.code !== 22 && effect.code !== 43) return;
            // Skip self-reference
            if (effect.dataId === skill.id) return;
            
            // For codes 21 and 22, only check if dataId matches a state
            // For code 43, only check if dataId matches a skill
            let expectedType = null;
            if (effect.code === 21 || effect.code === 22) {
                if (!idMaps.states.has(effect.dataId)) return;
                expectedType = 'STATE';
            } else if (effect.code === 43) {
                if (!idMaps.skills.has(effect.dataId)) return;
                expectedType = 'SKILL';
            }
            
            if (expectedType) {
                const processedSkill = processedData.skills.find(s => s && s.id === skill.id);
                if (processedSkill && processedSkill.effects) {
                    // Find matching effect by code and checking if description contains the marker with our dataId
                    const matchingEffect = processedSkill.effects.find(e => {
                        if (!e || e.code !== effect.code) return false;
                        // Check if description contains marker with our dataId
                        const markerPattern = new RegExp(`\\[\\[${expectedType}:${effect.dataId}:`, 'g');
                        return markerPattern.test(e.description || '');
                    });
                    if (matchingEffect) {
                        const description = matchingEffect.description || '';
                        if (!hasCrossReference(description, expectedType, effect.dataId)) {
                            const targetName = getEntityName(expectedType === 'STATE' ? 'states' : 'skills', effect.dataId);
                            issues.push({
                                sourceType: 'Skill',
                                sourceId: skill.id,
                                sourceName: skill.name || `Skill #${skill.id}`,
                                fieldName: `effects[${index}]`,
                                fieldCode: effect.code,
                                targetType: expectedType,
                                targetId: effect.dataId,
                                targetName: targetName || `${expectedType} #${effect.dataId}`,
                                location: `Skills effects processing - effect code ${effect.code}`
                            });
                        }
                    } else {
                        // Effect was filtered out but should have been processed
                        const targetName = getEntityName(expectedType === 'STATE' ? 'states' : 'skills', effect.dataId);
                        issues.push({
                            sourceType: 'Skill',
                            sourceId: skill.id,
                            sourceName: skill.name || `Skill #${skill.id}`,
                            fieldName: `effects[${index}]`,
                            fieldCode: effect.code,
                            targetType: expectedType,
                            targetId: effect.dataId,
                            targetName: targetName || `${expectedType} #${effect.dataId}`,
                            location: `Skills effects processing - effect code ${effect.code} (effect may have been filtered)`
                        });
                    }
                }
            }
        });
    });
    
    // Scan Items effects
    // Only check effect codes that reference entities: 21 (Add State), 22 (Remove State), 43 (Learn Skill)
    allData.items.forEach(item => {
        if (!item || !item.effects) return;
        item.effects.forEach((effect, index) => {
            if (!effect || effect.dataId === undefined || effect.dataId === 0) return;
            // Only check codes that reference entities
            if (effect.code !== 21 && effect.code !== 22 && effect.code !== 43) return;
            // Skip self-reference
            if (effect.dataId === item.id) return;
            
            // For codes 21 and 22, only check if dataId matches a state
            // For code 43, only check if dataId matches a skill
            let expectedType = null;
            if (effect.code === 21 || effect.code === 22) {
                if (!idMaps.states.has(effect.dataId)) return;
                expectedType = 'STATE';
            } else if (effect.code === 43) {
                if (!idMaps.skills.has(effect.dataId)) return;
                expectedType = 'SKILL';
            }
            
            if (expectedType) {
                const processedItem = processedData.items.find(i => i && i.id === item.id);
                if (processedItem && processedItem.effects) {
                    // Find matching effect by code and checking if description contains the marker with our dataId
                    const matchingEffect = processedItem.effects.find(e => {
                        if (!e || e.code !== effect.code) return false;
                        // Check if description contains marker with our dataId
                        const markerPattern = new RegExp(`\\[\\[${expectedType}:${effect.dataId}:`, 'g');
                        return markerPattern.test(e.description || '');
                    });
                    if (matchingEffect) {
                        const description = matchingEffect.description || '';
                        if (!hasCrossReference(description, expectedType, effect.dataId)) {
                            const targetName = getEntityName(expectedType === 'STATE' ? 'states' : 'skills', effect.dataId);
                            issues.push({
                                sourceType: 'Item',
                                sourceId: item.id,
                                sourceName: item.name || `Item #${item.id}`,
                                fieldName: `effects[${index}]`,
                                fieldCode: effect.code,
                                targetType: expectedType,
                                targetId: effect.dataId,
                                targetName: targetName || `${expectedType} #${effect.dataId}`,
                                location: `Items effects processing - effect code ${effect.code}`
                            });
                        }
                    } else {
                        // Effect was filtered out but should have been processed
                        const targetName = getEntityName(expectedType === 'STATE' ? 'states' : 'skills', effect.dataId);
                        issues.push({
                            sourceType: 'Item',
                            sourceId: item.id,
                            sourceName: item.name || `Item #${item.id}`,
                            fieldName: `effects[${index}]`,
                            fieldCode: effect.code,
                            targetType: expectedType,
                            targetId: effect.dataId,
                            targetName: targetName || `${expectedType} #${effect.dataId}`,
                            location: `Items effects processing - effect code ${effect.code} (effect may have been filtered)`
                        });
                    }
                }
            }
        });
    });
    
    // Scan States traits
    // Only check trait code 13 (State Rate) which references other states
    allData.states.forEach(state => {
        if (!state || !state.traits) return;
        state.traits.forEach((trait, index) => {
            if (!trait || trait.dataId === undefined || trait.dataId === 0) return;
            // Only check trait code 13 (State Rate) - references state IDs
            if (trait.code !== 13) return;
            // Skip self-reference
            if (trait.dataId === state.id) return;
            // Only check if dataId matches a state
            if (!idMaps.states.has(trait.dataId)) return;
            
            const processedState = processedData.states.find(s => s && s.id === state.id);
            if (processedState && processedState.traits) {
                // Find matching trait by code and checking if description contains the marker with our dataId
                const matchingTrait = processedState.traits.find(t => {
                    if (!t || t.code !== trait.code) return false;
                    // Check if description contains marker with our dataId
                    const markerPattern = new RegExp(`\\[\\[STATE:${trait.dataId}:`, 'g');
                    return markerPattern.test(t.description || '');
                });
                if (matchingTrait) {
                    const description = matchingTrait.description || '';
                    if (!hasCrossReference(description, 'STATE', trait.dataId)) {
                        const targetName = getEntityName('states', trait.dataId);
                        issues.push({
                            sourceType: 'State',
                            sourceId: state.id,
                            sourceName: state.name || `State #${state.id}`,
                            fieldName: `traits[${index}]`,
                            fieldCode: trait.code,
                            targetType: 'STATE',
                            targetId: trait.dataId,
                            targetName: targetName || `STATE #${trait.dataId}`,
                            location: `States traits processing - trait code ${trait.code}`
                        });
                    }
                } else {
                    // Trait was filtered out but should have been processed
                    const targetName = getEntityName('states', trait.dataId);
                    issues.push({
                        sourceType: 'State',
                        sourceId: state.id,
                        sourceName: state.name || `State #${state.id}`,
                        fieldName: `traits[${index}]`,
                        fieldCode: trait.code,
                        targetType: 'STATE',
                        targetId: trait.dataId,
                        targetName: targetName || `STATE #${trait.dataId}`,
                        location: `States traits processing - trait code ${trait.code} (trait may have been filtered)`
                    });
                }
            }
        });
    });
    
    // Scan Weapons traits
    // Only check trait code 13 (State Rate) which references states
    allData.weapons.forEach(weapon => {
        if (!weapon || !weapon.traits) return;
        weapon.traits.forEach((trait, index) => {
            if (!trait || trait.dataId === undefined || trait.dataId === 0) return;
            // Only check trait code 13 (State Rate) - references state IDs
            if (trait.code !== 13) return;
            // Skip self-reference
            if (trait.dataId === weapon.id) return;
            // Only check if dataId matches a state
            if (!idMaps.states.has(trait.dataId)) return;
            
            const processedWeapon = processedData.weapons.find(w => w && w.id === weapon.id);
            if (processedWeapon && processedWeapon.traits) {
                // Find matching trait by code and checking if description contains the marker with our dataId
                const matchingTrait = processedWeapon.traits.find(t => {
                    if (!t || t.code !== trait.code) return false;
                    // Check if description contains marker with our dataId
                    const markerPattern = new RegExp(`\\[\\[STATE:${trait.dataId}:`, 'g');
                    return markerPattern.test(t.description || '');
                });
                if (matchingTrait) {
                    const description = matchingTrait.description || '';
                    if (!hasCrossReference(description, 'STATE', trait.dataId)) {
                        const targetName = getEntityName('states', trait.dataId);
                        issues.push({
                            sourceType: 'Weapon',
                            sourceId: weapon.id,
                            sourceName: weapon.name || `Weapon #${weapon.id}`,
                            fieldName: `traits[${index}]`,
                            fieldCode: trait.code,
                            targetType: 'STATE',
                            targetId: trait.dataId,
                            targetName: targetName || `STATE #${trait.dataId}`,
                            location: `Weapons traits processing - trait code ${trait.code}`
                        });
                    }
                } else {
                    // Trait was filtered out but should have been processed
                    const targetName = getEntityName('states', trait.dataId);
                    issues.push({
                        sourceType: 'Weapon',
                        sourceId: weapon.id,
                        sourceName: weapon.name || `Weapon #${weapon.id}`,
                        fieldName: `traits[${index}]`,
                        fieldCode: trait.code,
                        targetType: 'STATE',
                        targetId: trait.dataId,
                        targetName: targetName || `STATE #${trait.dataId}`,
                        location: `Weapons traits processing - trait code ${trait.code} (trait may have been filtered)`
                    });
                }
            }
        });
    });
    
    // Scan Armors traits
    // Only check trait code 13 (State Rate) which references states
    allData.armors.forEach(armor => {
        if (!armor || !armor.traits) return;
        armor.traits.forEach((trait, index) => {
            if (!trait || trait.dataId === undefined || trait.dataId === 0) return;
            // Only check trait code 13 (State Rate) - references state IDs
            if (trait.code !== 13) return;
            // Skip self-reference
            if (trait.dataId === armor.id) return;
            // Only check if dataId matches a state
            if (!idMaps.states.has(trait.dataId)) return;
            
            const processedArmor = processedData.armors.find(a => a && a.id === armor.id);
            if (processedArmor && processedArmor.traits) {
                // Find matching trait by code and checking if description contains the marker with our dataId
                const matchingTrait = processedArmor.traits.find(t => {
                    if (!t || t.code !== trait.code) return false;
                    // Check if description contains marker with our dataId
                    const markerPattern = new RegExp(`\\[\\[STATE:${trait.dataId}:`, 'g');
                    return markerPattern.test(t.description || '');
                });
                if (matchingTrait) {
                    const description = matchingTrait.description || '';
                    if (!hasCrossReference(description, 'STATE', trait.dataId)) {
                        const targetName = getEntityName('states', trait.dataId);
                        issues.push({
                            sourceType: 'Armor',
                            sourceId: armor.id,
                            sourceName: armor.name || `Armor #${armor.id}`,
                            fieldName: `traits[${index}]`,
                            fieldCode: trait.code,
                            targetType: 'STATE',
                            targetId: trait.dataId,
                            targetName: targetName || `STATE #${trait.dataId}`,
                            location: `Armors traits processing - trait code ${trait.code}`
                        });
                    }
                } else {
                    // Trait was filtered out but should have been processed
                    const targetName = getEntityName('states', trait.dataId);
                    issues.push({
                        sourceType: 'Armor',
                        sourceId: armor.id,
                        sourceName: armor.name || `Armor #${armor.id}`,
                        fieldName: `traits[${index}]`,
                        fieldCode: trait.code,
                        targetType: 'STATE',
                        targetId: trait.dataId,
                        targetName: targetName || `STATE #${trait.dataId}`,
                        location: `Armors traits processing - trait code ${trait.code} (trait may have been filtered)`
                    });
                }
            }
        });
    });
    
    // Scan Enemies actions (skillId) - already handled, but verify
    allData.enemies.forEach(enemy => {
        if (!enemy || !enemy.actions) return;
        enemy.actions.forEach((action, index) => {
            if (!action || !action.skillId || action.skillId === 0) return;
            // Skip self-reference
            if (action.skillId === enemy.id) return;
            
            if (idMaps.skills.has(action.skillId)) {
                const processedEnemy = processedData.enemies.find(e => e && e.id === enemy.id);
                if (processedEnemy && processedEnemy.actions && processedEnemy.actions[index]) {
                    const skillName = processedEnemy.actions[index].skillName || '';
                    if (!hasCrossReference(skillName, 'SKILL', action.skillId)) {
                        issues.push({
                            sourceType: 'Enemy',
                            sourceId: enemy.id,
                            sourceName: enemy.name || `Enemy #${enemy.id}`,
                            fieldName: `actions[${index}].skillId`,
                            fieldCode: null,
                            targetType: 'SKILL',
                            targetId: action.skillId,
                            targetName: getEntityName('skills', action.skillId) || `Skill #${action.skillId}`,
                            location: `Enemies actions processing - skillId`
                        });
                    }
                }
            }
        });
    });
    
    // Scan Enemies dropItems (dataId) - already handled, but verify
    allData.enemies.forEach(enemy => {
        if (!enemy || !enemy.dropItems) return;
        enemy.dropItems.forEach((drop, index) => {
            if (!drop || drop.dataId === undefined || drop.dataId === 0) return;
            // Skip self-reference
            if (drop.dataId === enemy.id) return;
            // Skip gold (kind 0)
            if (drop.kind === 0) return;
            
            let targetType = null;
            let targetName = null;
            if (drop.kind === 1 && idMaps.items.has(drop.dataId)) {
                targetType = 'ITEM';
                targetName = getEntityName('items', drop.dataId);
            } else if (drop.kind === 2 && idMaps.weapons.has(drop.dataId)) {
                targetType = 'WEAPON';
                targetName = getEntityName('weapons', drop.dataId);
            } else if (drop.kind === 3 && idMaps.armors.has(drop.dataId)) {
                targetType = 'ARMOR';
                targetName = getEntityName('armors', drop.dataId);
            }
            
            if (targetType) {
                const processedEnemy = processedData.enemies.find(e => e && e.id === enemy.id);
                if (processedEnemy && processedEnemy.dropItems && processedEnemy.dropItems[index]) {
                    const name = processedEnemy.dropItems[index].name || '';
                    if (!hasCrossReference(name, targetType, drop.dataId)) {
                        issues.push({
                            sourceType: 'Enemy',
                            sourceId: enemy.id,
                            sourceName: enemy.name || `Enemy #${enemy.id}`,
                            fieldName: `dropItems[${index}].dataId`,
                            fieldCode: drop.kind,
                            targetType: targetType,
                            targetId: drop.dataId,
                            targetName: targetName || `${targetType} #${drop.dataId}`,
                            location: `Enemies dropItems processing - kind ${drop.kind}`
                        });
                    }
                }
            }
        });
    });
    
    return issues;
}

// Inferred Data Detection System
// Detects when information is displayed as "opinion" or inferred without proper basis
// This includes unmapped parameters, unknown trait codes, and other inferred data
// CHALLENGES ALL MAPPINGS - requires sources for everything
function detectInferredDataWithoutBasis(processedData, allData) {
    const issues = [];
    
    // Define known parameter mappings based on editor screenshots and RPG Maker VX Ace documentation
    // Extended Parameters (8-17) - SOURCE: editor-screenshot (200544.png)
    const knownExtendedParams = {
        8: "Hit Rate",
        9: "Evasion Rate",
        10: "Critical Hit Rate",
        11: "Critical Evasion Rate",
        12: "Magic Evasion Rate",
        13: "Magic Reflection Rate",
        14: "Counterattack Rate",
        15: "HP Regeneration Rate",
        16: "MP Regeneration Rate"
        // 17: TP Regeneration Rate - removed (TP not in database)
    };
    
    // Source registry for extended parameters (8-16)
    const extendedParamSources = {
        8: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows HIT", screenshot: "200544.png" },
        9: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows EVA", screenshot: "200544.png" },
        10: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows CRI", screenshot: "200544.png" },
        11: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows CEV", screenshot: "200544.png" },
        12: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows MEV", screenshot: "200544.png" },
        13: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows MRF", screenshot: "200544.png" },
        14: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows CNT", screenshot: "200544.png" },
        15: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows HRG", screenshot: "200544.png" },
        16: { source: "editor-screenshot", evidence: "Ex-Parameter dropdown shows MRG", screenshot: "200544.png" }
    };
    
    // Special Parameters (18-27) - SOURCE: editor-screenshot (200552.png)
    const knownSpecialParams = {
        18: "Target Rate",           // TGR
        19: "Guard Effectiveness",   // GRD
        20: "Recovery Effectiveness", // REC
        21: "Pharmacology",          // PHA
        22: "MP Cost Rate",          // MCR
        // 23: TP Charge Rate - removed (TP not in database)
        24: "Physical Damage Rate",  // PDR
        25: "Magical Damage Rate",   // MDR
        26: "Floor Damage Rate",     // FDR
        27: "Experience Rate"        // EXR
    };
    
    // Source registry for special parameters (18-27)
    const specialParamSources = {
        18: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows TGR", screenshot: "200552.png" },
        19: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows GRD", screenshot: "200552.png" },
        20: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows REC", screenshot: "200552.png" },
        21: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows PHA", screenshot: "200552.png" },
        22: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows MCR", screenshot: "200552.png" },
        // 23: TP Charge Rate - removed
        24: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows PDR", screenshot: "200552.png" },
        25: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows MDR", screenshot: "200552.png" },
        26: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows FDR", screenshot: "200552.png" },
        27: { source: "editor-screenshot", evidence: "Sp-Parameter dropdown shows EXR", screenshot: "200552.png" }
    };
    
    // All known parameters that should be mapped
    const allKnownParams = {
        ...knownExtendedParams,
        ...knownSpecialParams
    };
    
    // All parameter sources
    const allParamSources = {
        ...parameterNameSources,  // 0-7 from system.json
        ...extendedParamSources,  // 8-16 from editor screenshots
        ...specialParamSources    // 18-27 from editor screenshots
    };
    
    // Currently mapped parameters in code (from processTraits function and parameter bonus processing)
    // Extended Parameters (8-16) - mapped in processTraits (code 22) and parameter bonus processing
    // Special Parameters (18-27) - mapped in processTraits (code 23) and parameter bonus processing
    const currentlyMappedParams = {
        // Extended Parameters (8-16) - SOURCE: editor-screenshot (200544.png)
        8: "Hit Rate",
        9: "Evasion Rate",
        10: "Critical Hit Rate",
        11: "Critical Evasion Rate",
        12: "Magic Evasion Rate",
        13: "Magic Reflection Rate",
        14: "Counterattack Rate",
        15: "HP Regeneration Rate",
        16: "MP Regeneration Rate",
        // Special Parameters (18-27) - SOURCE: editor-screenshot (200552.png)
        18: "Target Rate",
        19: "Guard Effectiveness",
        20: "Recovery Effectiveness",
        21: "Pharmacology",
        22: "MP Cost Rate",
        24: "Physical Damage Rate",
        25: "Magical Damage Rate",
        26: "Floor Damage Rate",
        27: "Experience Rate",
        // Custom parameters (not in standard VX Ace)
        35: "HP Drain Rate", // Custom parameter, not in standard VX Ace
        39: "MP Drain Rate"  // Custom parameter, not in standard VX Ace
    };
    
    // Source registry for currently mapped custom parameters
    // ⚠️ NOTE: These are custom parameters not in standard RPG Maker VX Ace
    // They are marked as "none" because they have no documented source
    // They will be flagged by the detection system until proper source is found
    // ⚠️ FORBIDDEN: Do not use "ASSUMED" or "inferred" language - use "none" source only
    const customParamSources = {
        35: { source: "none", evidence: "No source documented - Custom parameter not in standard VX Ace" },
        39: { source: "none", evidence: "No source documented - Custom parameter not in standard VX Ace" }
    };
    
    // Known trait codes from stateTraitCodes
    const knownTraitCodes = new Set(Object.keys(stateTraitCodes).map(k => parseInt(k)));
    
    // ============================================================================
    // SOURCE VERIFICATION - Check if mappings have proper sources
    // ============================================================================
    
    // Check all trait codes for sources
    Object.keys(stateTraitCodes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!traitCodeSources[code] || traitCodeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'trait_code',
                code: code,
                name: stateTraitCodes[code],
                source: traitCodeSources[code]?.source || "missing",
                evidence: traitCodeSources[code]?.evidence || "No source registry entry",
                location: `stateTraitCodes[${code}]`
            });
        }
    });
    
    // Check all effect codes for sources
    Object.keys(effectCodes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!effectCodeSources[code] || effectCodeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'effect_code',
                code: code,
                name: effectCodes[code],
                source: effectCodeSources[code]?.source || "missing",
                evidence: effectCodeSources[code]?.evidence || "No source registry entry",
                location: `effectCodes[${code}]`
            });
        }
    });
    
    // NOTE: Translations don't need sources - they are interpretive, not factual mappings
    // Element translations are excluded from source verification
    
    // Check all scope types for sources
    Object.keys(scopeTypes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!scopeTypeSources[code] || scopeTypeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'scope_type',
                code: code,
                name: scopeTypes[code],
                source: scopeTypeSources[code]?.source || "missing",
                evidence: scopeTypeSources[code]?.evidence || "No source registry entry",
                location: `scopeTypes[${code}]`
            });
        }
    });

    // Check all hit types for sources
    Object.keys(hitTypes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!hitTypeSources[code] || hitTypeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'hit_type',
                code: code,
                name: hitTypes[code],
                source: hitTypeSources[code]?.source || "missing",
                evidence: hitTypeSources[code]?.evidence || "No source registry entry",
                location: `hitTypes[${code}]`
            });
        }
    });
    
    // Check all damage types for sources
    Object.keys(damageTypes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!damageTypeSources[code] || damageTypeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'damage_type',
                code: code,
                name: damageTypes[code],
                source: damageTypeSources[code]?.source || "missing",
                evidence: damageTypeSources[code]?.evidence || "No source registry entry",
                location: `damageTypes[${code}]`
            });
        }
    });
    
    // Check all occasion types for sources
    Object.keys(occasionTypes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!occasionTypeSources[code] || occasionTypeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'occasion_type',
                code: code,
                name: occasionTypes[code],
                source: occasionTypeSources[code]?.source || "missing",
                evidence: occasionTypeSources[code]?.evidence || "No source registry entry",
                location: `occasionTypes[${code}]`
            });
        }
    });
    
    // Check all restriction types for sources
    Object.keys(restrictionTypes).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!restrictionTypeSources[code] || restrictionTypeSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'restriction_type',
                code: code,
                name: restrictionTypes[code],
                source: restrictionTypeSources[code]?.source || "missing",
                evidence: restrictionTypeSources[code]?.evidence || "No source registry entry",
                location: `restrictionTypes[${code}]`
            });
        }
    });
    
    // Check all auto removal timings for sources
    Object.keys(autoRemovalTimings).forEach(codeStr => {
        const code = parseInt(codeStr);
        if (!autoRemovalTimingSources[code] || autoRemovalTimingSources[code].source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'auto_removal_timing',
                code: code,
                name: autoRemovalTimings[code],
                source: autoRemovalTimingSources[code]?.source || "missing",
                evidence: autoRemovalTimingSources[code]?.evidence || "No source registry entry",
                location: `autoRemovalTimings[${code}]`
            });
        }
    });
    
    // Check parameter mappings - verify sources exist
    Object.keys(allParamSources).forEach(paramIdStr => {
        const paramId = parseInt(paramIdStr);
        const sourceInfo = allParamSources[paramId];
        if (!sourceInfo || sourceInfo.source === "none") {
            issues.push({
                type: 'mapping_without_source',
                category: 'parameter',
                paramId: paramId,
                name: allKnownParams[paramId] || parameterNames[paramId] || "Unknown",
                source: sourceInfo?.source || "missing",
                evidence: sourceInfo?.evidence || "No source registry entry",
                location: `parameter ${paramId}`
            });
        }
    });
    
    // Helper function to check if a parameter is unmapped but known
    const isUnmappedKnownParameter = (dataId) => {
        // Standard parameters (0-7) are always mapped
        if (dataId >= 0 && dataId <= 7) return false;
        // Check if it's a known parameter but not in currentlyMappedParams
        return allKnownParams.hasOwnProperty(dataId) && !currentlyMappedParams.hasOwnProperty(dataId);
    };
    
    // Helper function to check if a parameter is completely unknown
    const isUnknownParameter = (dataId) => {
        if (dataId >= 0 && dataId <= 7) return false;
        if (currentlyMappedParams.hasOwnProperty(dataId)) return false;
        if (allKnownParams.hasOwnProperty(dataId)) return false;
        return true;
    };
    
    // Helper function to check if a mapping has a proper source (not "none")
    const hasProperSource = (sourceInfo) => {
        return sourceInfo && sourceInfo.source && sourceInfo.source !== "none";
    };
    
    // Scan all processed data for inferred data issues
    const scanTraits = (traits, sourceType, sourceId, sourceName) => {
        if (!traits || !Array.isArray(traits)) return;
        
        traits.forEach((trait, index) => {
            // Check for unknown trait codes
            // Note: Code 13 (TP Regeneration) was intentionally removed, so it's expected to be "unknown"
            // Code 61 might be a custom trait code used in this game
            if (trait.code !== undefined && !knownTraitCodes.has(trait.code)) {
                // Code 13 is now "State Rate" (valid trait code) - no longer skipping
                
                issues.push({
                    type: 'unknown_trait_code',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    traitIndex: index,
                    code: trait.code,
                    dataId: trait.dataId,
                    value: trait.value,
                    description: trait.description,
                    location: `trait #${index}`
                });
            }
            
            // Check for unmapped known parameters
            if (trait.dataId !== undefined && isUnmappedKnownParameter(trait.dataId)) {
                const knownName = allKnownParams[trait.dataId];
                issues.push({
                    type: 'unmapped_known_parameter',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    traitIndex: index,
                    code: trait.code,
                    dataId: trait.dataId,
                    knownName: knownName,
                    value: trait.value,
                    description: trait.description,
                    location: `trait #${index}`
                });
            }
            
            // Check for completely unknown parameters
            // EXCLUDE trait codes that use IDs other than parameter IDs:
            // - Code 11 (Element Rate): dataId is an element ID
            // - Code 13 (State Rate): dataId is a state ID
            // - Code 14 (State Resist): dataId is a state ID
            // - Code 31 (Attack Element): dataId is an element ID
            // - Code 32 (Attack State): dataId is a state ID
            // - Code 41 (Add Skill Type): dataId is a skill type ID
            // - Code 42 (Seal Skill Type): dataId is a skill type ID
            // - Code 43 (Add Skill): dataId is a skill ID
            // - Code 44 (Seal Skill): dataId is a skill ID
            const usesNonParameterId = trait.code === 11 || trait.code === 13 || trait.code === 14 || 
                                       trait.code === 31 || trait.code === 32 || 
                                       trait.code === 41 || trait.code === 42 || 
                                       trait.code === 43 || trait.code === 44;
            if (trait.dataId !== undefined && isUnknownParameter(trait.dataId) && !usesNonParameterId) {
                issues.push({
                    type: 'unknown_parameter',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    traitIndex: index,
                    code: trait.code,
                    dataId: trait.dataId,
                    value: trait.value,
                    description: trait.description,
                    location: `trait #${index}`
                });
            }
            
            // Check if description contains "Unknown Parameter" or "Unknown Trait"
            if (trait.description && (
                trait.description.includes('Unknown Parameter') ||
                trait.description.includes('Unknown Trait') ||
                trait.codeName === 'Unknown Trait'
            )) {
                issues.push({
                    type: 'displayed_as_unknown',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    traitIndex: index,
                    code: trait.code,
                    dataId: trait.dataId,
                    value: trait.value,
                    description: trait.description,
                    codeName: trait.codeName,
                    location: `trait #${index}`
                });
            }
            
            // Check for ignored data when code/codeName is shown
            // Detects when ANY trait data (dataId, value) exists but is not meaningfully used in description
            // This catches ALL cases where data exists but is ignored, including:
            // 1. Trait codes without handlers (fall back to codeName, ignoring dataId/value)
            // 2. DataId out of known range (e.g., Ex-Parameter dataId 10+ shown as "Ex-Parameter 10")
            // 3. Generic placeholders (e.g., "Unknown Parameter", "Parameter 10" for unmapped dataId)
            // Note: Must check if dataId OR value exists (not just both) to catch all ignored data cases
            // Also check for null (some data might have null instead of undefined)
            const hasDataId = trait.dataId !== undefined && trait.dataId !== null;
            const hasValue = trait.value !== undefined && trait.value !== null;
            
            if (trait.codeName && (hasDataId || hasValue)) {
                let isIgnored = false;
                let reason = "";
                
                // Case 1: Description is just the codeName (fallback - ALL data is ignored)
                // This catches traits with dataId/value that have no handler and fall back to codeName
                // This is the most common case - trait codes without handlers (11, 12, 31-34, 41, 43, 44, 51-55, 61-64)
                const descriptionIsJustCodeName = trait.description === trait.codeName || 
                                                 (trait.description && trait.description.trim() === trait.codeName.trim());
                
                if (descriptionIsJustCodeName) {
                    isIgnored = true;
                    const dataParts = [];
                    if (hasDataId) dataParts.push(`dataId: ${trait.dataId}`);
                    if (hasValue) dataParts.push(`value: ${trait.value}`);
                    reason = `Description equals codeName - ${dataParts.join(', ')} ignored`;
                }
                
                // Case 2: DataId exists but shown as generic placeholder (unmapped dataId)
                // Check for patterns like "Ex-Parameter 10", "Sp-Parameter 10", "Parameter 10", etc.
                // These indicate dataId exists but is out of known range or unmapped
                if (!isIgnored && hasDataId && trait.description) {
                    // Whitelist: State 204 is intentionally nameless (vital spot state)
                    // State codes that reference states: 13 (State Rate), 14 (State Resist), 32 (Attack State)
                    const isStateReference = trait.code === 13 || trait.code === 14 || trait.code === 32;
                    const isWhitelistedState = isStateReference && trait.dataId === 204;
                    
                    // Check for generic placeholder patterns in description
                    const genericPatterns = [
                        new RegExp(`\\bParameter\\s+${trait.dataId}\\b`),
                        new RegExp(`\\bEx-Parameter\\s+${trait.dataId}\\b`),
                        new RegExp(`\\bSp-Parameter\\s+${trait.dataId}\\b`),
                        new RegExp(`\\bCollapse type\\s+${trait.dataId}\\b`),
                        /Unknown Parameter/
                    ];
                    
                    // Only check for "Unknown State" if not whitelisted
                    if (!isWhitelistedState) {
                        genericPatterns.push(/Unknown State/);
                    }
                    
                    const hasGenericPlaceholder = genericPatterns.some(pattern => pattern.test(trait.description));
                    
                    if (hasGenericPlaceholder) {
                        isIgnored = true;
                        reason = `DataId (${trait.dataId}) shown as generic/unmapped placeholder`;
                    }
                }
                
                if (isIgnored) {
                    issues.push({
                        type: 'ignored_data_id_value',
                        sourceType: sourceType,
                        sourceId: sourceId,
                        sourceName: sourceName,
                        traitIndex: index,
                        code: trait.code,
                        codeName: trait.codeName,
                        dataId: trait.dataId,
                        value: trait.value,
                        description: trait.description,
                        location: `trait #${index}`,
                        message: `${trait.codeName}: ${reason}`
                    });
                }
            }
        });
    };
    
    // Scan parameter bonuses for unmapped parameters
    const scanParams = (params, sourceType, sourceId, sourceName) => {
        if (!params || !Array.isArray(params)) return;
        
        params.forEach((param) => {
            if (!param || param.value === 0 || param.value === undefined) return;
            
            // Check if parameter name is "Unknown Parameter X"
            if (param.name && param.name.includes('Unknown Parameter')) {
                // Extract parameter ID from name if possible (e.g., "Unknown Parameter 18")
                const match = param.name.match(/Unknown Parameter (\d+)/);
                const paramId = match ? parseInt(match[1]) : null;
                
                issues.push({
                    type: 'unmapped_parameter_bonus',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    dataId: paramId,
                    value: param.value,
                    name: param.name,
                    location: `parameter bonus: ${param.name}`
                });
            }
            
            // Note: We can't easily check if it's an unmapped known parameter from the processed data
            // because the original parameter index is lost. This would need to be checked during processing.
        });
    };
    
    // Scan effects for inferred data
    const scanEffects = (effects, sourceType, sourceId, sourceName) => {
        if (!effects || !Array.isArray(effects)) return;
        
        effects.forEach((effect, index) => {
            // Check for unknown parameter in effects
            if (effect.dataId !== undefined && isUnmappedKnownParameter(effect.dataId)) {
                const knownName = allKnownParams[effect.dataId];
                issues.push({
                    type: 'unmapped_known_parameter_effect',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    effectIndex: index,
                    code: effect.code,
                    dataId: effect.dataId,
                    knownName: knownName,
                    value: effect.value,
                    description: effect.description,
                    location: `effect #${index}`
                });
            }
            
            // Check if description contains "Unknown Parameter"
            if (effect.description && effect.description.includes('Unknown Parameter')) {
                issues.push({
                    type: 'displayed_as_unknown_effect',
                    sourceType: sourceType,
                    sourceId: sourceId,
                    sourceName: sourceName,
                    effectIndex: index,
                    code: effect.code,
                    dataId: effect.dataId,
                    value: effect.value,
                    description: effect.description,
                    location: `effect #${index}`
                });
            }
        });
    };
    
    // Scan all data types
    ['skills', 'states', 'weapons', 'armors', 'items', 'enemies'].forEach(dataType => {
        const processedItems = processedData[dataType];
        const rawItems = allData[dataType];
        if (!processedItems || !Array.isArray(processedItems)) return;
        
        processedItems.forEach((processedItem, index) => {
            if (!processedItem) return;
            
            // Scan traits
            if (processedItem.traits) {
                scanTraits(processedItem.traits, dataType, processedItem.id, processedItem.name || `#${processedItem.id}`);
            }
            
            // Scan parameter bonuses from processed data
            if (processedItem.params) {
                scanParams(processedItem.params, dataType, processedItem.id, processedItem.name || `#${processedItem.id}`);
            }
            
            // Scan raw parameter arrays for unmapped known parameters
            if (rawItems && Array.isArray(rawItems)) {
                const rawItem = rawItems.find(r => r && r.id === processedItem.id);
                if (rawItem && rawItem.params && Array.isArray(rawItem.params)) {
                    rawItem.params.forEach((value, paramIndex) => {
                        if (value !== 0 && isUnmappedKnownParameter(paramIndex)) {
                            const knownName = allKnownParams[paramIndex];
                            issues.push({
                                type: 'unmapped_known_parameter_bonus',
                                sourceType: dataType,
                                sourceId: processedItem.id,
                                sourceName: processedItem.name || `#${processedItem.id}`,
                                paramIndex: paramIndex,
                                dataId: paramIndex,
                                knownName: knownName,
                                value: value,
                                location: `raw parameter array index ${paramIndex}`
                            });
                        }
                    });
                }
            }
            
            // Scan effects (for items and skills)
            if (processedItem.effects) {
                scanEffects(processedItem.effects, dataType, processedItem.id, processedItem.name || `#${processedItem.id}`);
            }
        });
    });
    
    return issues;
}

// Run automatic detection
const allData = {
    skills: skillsData,
    states: statesData,
    weapons: weaponsData,
    armors: armorsData,
    items: itemsData,
    enemies: enemiesData
};

const processedData = {
    skills: processedSkills,
    states: processedStates,
    weapons: processedWeapons,
    armors: processedArmors,
    items: processedItems,
    enemies: processedEnemies
};

const detectedMissingRefs = detectMissingCrossReferences(allData, processedData);
const detectedInferredData = detectInferredDataWithoutBasis(processedData, allData);

// Write to file
fs.writeFileSync(path.join(__dirname, 'processed-data.json'), JSON.stringify(output, null, 2));
// Processed items (no verbose logging)

// Summary: Count untranslated items
const untranslatedSkills = processedSkills.filter(s => 
    containsJapanese(s.name) || 
    containsJapanese(s.description) || 
    containsJapanese(s.message1) || 
    containsJapanese(s.message2) || 
    (s.note && s.note.untranslated) ||
    (s.effects && s.effects.some(effect => effect.description && containsJapanese(effect.description)))
).length;

const untranslatedStates = processedStates.filter(s => 
    containsJapanese(s.name) || 
    containsJapanese(s.message1) || 
    containsJapanese(s.message2) || 
    containsJapanese(s.message3) || 
    containsJapanese(s.message4) || 
    (s.note && s.note.untranslated) ||
    (s.traits && s.traits.some(trait => trait.description && containsJapanese(trait.description)))
).length;

const untranslatedWeapons = processedWeapons.filter(w => 
    containsJapanese(w.name) || 
    containsJapanese(w.description) || 
    (w.note && w.note.untranslated) ||
    (w.traits && w.traits.some(trait => trait.description && containsJapanese(trait.description)))
).length;

const untranslatedArmors = processedArmors.filter(a => 
    containsJapanese(a.name) || 
    containsJapanese(a.description) || 
    (a.note && a.note.untranslated) ||
    (a.traits && a.traits.some(trait => trait.description && containsJapanese(trait.description)))
).length;

const untranslatedEnemies = processedEnemies.filter(e => 
    containsJapanese(e.name) || 
    (e.note && e.note.untranslated) ||
    (e.traits && e.traits.some(trait => trait.description && containsJapanese(trait.description)))
).length;

const untranslatedItems = processedItems.filter(i => 
    containsJapanese(i.name) || 
    containsJapanese(i.description) || 
    (i.note && i.note.untranslated) ||
    (i.effects && i.effects.some(effect => effect.description && containsJapanese(effect.description)))
).length;

const totalUntranslated = untranslatedSkills + untranslatedStates + untranslatedWeapons + untranslatedArmors + untranslatedEnemies + untranslatedItems;

// ============================================================================
// REPORTING SYSTEM
// ============================================================================
// IMPORTANT: All success messages must show remaining issues count (0), NOT
// resolved/solved counts. This makes it clear there are no remaining issues.
// Format: "✅ 0 [issue type]" when successful, "⚠️  N [issue type]" when issues exist.
// ============================================================================

// Translation Status
console.log(`\n📊 Translation Status:`);
if (totalUntranslated > 0) {
    console.log(`   ⚠️  ${totalUntranslated} items with untranslated content:`);
    console.log(`      Skills: ${untranslatedSkills}, States: ${untranslatedStates}, Weapons: ${untranslatedWeapons}`);
    console.log(`      Armors: ${untranslatedArmors}, Enemies: ${untranslatedEnemies}, Items: ${untranslatedItems}`);
} else {
    console.log(`   ✅ 0 items with untranslated content`);
}

// ID Reference Resolution
console.log(`\n🔎 ID Reference Resolution:`);
if (idRefStats.unresolvedDetections > 0) {
    console.log(`   ⚠️  ${idRefStats.unresolvedDetections} unresolved out of ${idRefStats.totalDetections} detected`);
    console.log(`   Total replacements: ${idRefStats.totalReplacements}`);
    console.log(`   By type: Skills: ${idRefStats.byType.skills}, States: ${idRefStats.byType.states}, Weapons: ${idRefStats.byType.weapons}`);
    console.log(`   Armors: ${idRefStats.byType.armors}, Enemies: ${idRefStats.byType.enemies}, Items: ${idRefStats.byType.items}`);
} else {
    console.log(`   ✅ 0 unresolved ID references`);
}

// Automatic Cross-Reference Detection
console.log(`\n🔍 Automatic Cross-Reference Detection:`);
if (detectedMissingRefs.length > 0) {
    console.log(`   ⚠️  ${detectedMissingRefs.length} potential missing cross-references:`);
    console.log(``);
    
    // Group by source type
    const bySourceType = {};
    detectedMissingRefs.forEach(issue => {
        if (!bySourceType[issue.sourceType]) bySourceType[issue.sourceType] = [];
        bySourceType[issue.sourceType].push(issue);
    });
    
    Object.entries(bySourceType).forEach(([sourceType, issues]) => {
        console.log(`   ${sourceType} (${issues.length} issues):`);
        issues.slice(0, 10).forEach(issue => {
            console.log(`      ${issue.sourceType} #${issue.sourceId} (${issue.sourceName})`);
            console.log(`         Field: ${issue.fieldName} (code: ${issue.fieldCode || 'N/A'})`);
            console.log(`         Missing: ${issue.targetType} #${issue.targetId} (${issue.targetName})`);
            console.log(`         Location: ${issue.location}`);
            console.log(``);
        });
        if (issues.length > 10) {
            console.log(`      ... and ${issues.length - 10} more ${sourceType} issues`);
            console.log(``);
        }
    });
} else {
    console.log(`   ✅ 0 missing cross-references found`);
}

// ============================================================================
// INFERRED DATA DETECTION REPORTING
// ============================================================================
// IMPORTANT: All detection reports must use SIMPLE ONE-LINE OUTPUTS only.
// - Each issue type should be reported as a single line with count
// - Format: "✅ 0 [issue type]" when successful, "⚠️  N [issue type]" when issues exist
// - Do NOT add detailed multi-line examples or verbose output here
// - This keeps the output clean and readable. Detailed information is available
//   in the detection systems themselves and can be logged separately if needed.
// - Each point (issue type) should be an independent line, not nested/indented
// ============================================================================

// Inferred Data Without Basis Detection
console.log(`\n🎯 Inferred Data Detection:`);
if (detectedInferredData.length > 0) {
    // Count mappings without sources (CRITICAL - challenges all assumptions)
    const mappingsWithoutSource = detectedInferredData.filter(i => i.type === 'mapping_without_source');
    
    // Count unmapped known parameters (most critical)
    const unmappedKnownParams = detectedInferredData.filter(i => 
        i.type === 'unmapped_known_parameter' || 
        i.type === 'unmapped_known_parameter_bonus' ||
        i.type === 'unmapped_known_parameter_effect'
    );
    
    // Count displayed as unknown
    const displayedAsUnknown = detectedInferredData.filter(i => 
        i.type === 'displayed_as_unknown' || 
        i.type === 'displayed_as_unknown_effect'
    );
    
    // Count unknown trait codes
    const unknownTraitCodes = detectedInferredData.filter(i => i.type === 'unknown_trait_code');
    
    // Count completely unknown parameters (will be reported separately below)
    const unknownParamsCount = detectedInferredData.filter(i => i.type === 'unknown_parameter').length;
    
    // Main summary line
    console.log(`   ⚠️  ${detectedInferredData.length} instances of inferred data without basis`);
    
    // Each issue type as independent one-line output (only show if count > 0)
    if (mappingsWithoutSource.length > 0) {
        console.log(`   🔍 Mappings without sources: ⚠️  ${mappingsWithoutSource.length} instances`);
    }
    if (unmappedKnownParams.length > 0) {
        console.log(`   🔍 Unmapped known parameters: ⚠️  ${unmappedKnownParams.length} instances`);
    }
    if (displayedAsUnknown.length > 0) {
        console.log(`   🔍 Displayed as unknown: ⚠️  ${displayedAsUnknown.length} instances`);
    }
    if (unknownTraitCodes.length > 0) {
        console.log(`   🔍 Unknown trait codes: ⚠️  ${unknownTraitCodes.length} instances`);
    }
    if (unknownParamsCount > 0) {
        console.log(`   🔍 Completely unknown parameters: ⚠️  ${unknownParamsCount} instances`);
    }
} else {
    console.log(`   ✅ 0 instances of inferred data without basis`);
}

// Unknown Parameters Detection (independent section)
// This detects parameters that are completely unknown (not in any known parameter list)
const unknownParams = detectedInferredData.filter(i => i.type === 'unknown_parameter');
console.log(`\n🔍 Unknown Parameters:`);
if (unknownParams.length > 0) {
    console.log(`   ⚠️  ${unknownParams.length} instances`);
    
    // Detailed report (only shown with --report-unknown flag)
    if (process.argv.includes('--report-unknown') || process.argv.includes('--detailed-unknown')) {
        const showFullDetails = process.argv.includes('--report-unknown-full') || process.argv.includes('--full');
        
        console.log(`\n${'='.repeat(80)}`);
        console.log(`UNKNOWN PARAMETERS - ${showFullDetails ? 'FULL DETAILED' : 'SUMMARY'} REPORT`);
        console.log('='.repeat(80));
        
        // Group by trait code
        const byTraitCode = {};
        unknownParams.forEach(issue => {
            const key = `${issue.code} (${issue.codeName || 'Unknown Trait'})`;
            if (!byTraitCode[key]) {
                byTraitCode[key] = [];
            }
            byTraitCode[key].push(issue);
        });
        
        // Group by dataId
        const byDataId = {};
        unknownParams.forEach(issue => {
            const key = issue.dataId;
            if (!byDataId[key]) {
                byDataId[key] = [];
            }
            byDataId[key].push(issue);
        });
        
        // Group by source type
        const bySourceType = {};
        unknownParams.forEach(issue => {
            if (!bySourceType[issue.sourceType]) {
                bySourceType[issue.sourceType] = [];
            }
            bySourceType[issue.sourceType].push(issue);
        });
        
        console.log('\n📊 Summary by Trait Code:');
        Object.entries(byTraitCode)
            .sort((a, b) => b[1].length - a[1].length)
            .forEach(([codeName, issues]) => {
                console.log(`   ${codeName}: ${issues.length} instances`);
            });
        
        console.log('\n📊 Summary by Parameter ID (dataId):');
        Object.entries(byDataId)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .forEach(([dataId, issues]) => {
                console.log(`   Parameter ${dataId}: ${issues.length} instances`);
            });
        
        console.log('\n📊 Summary by Source Type:');
        Object.entries(bySourceType)
            .sort((a, b) => b[1].length - a[1].length)
            .forEach(([sourceType, issues]) => {
                console.log(`   ${sourceType}: ${issues.length} instances`);
            });
        
        // Show sample items
        console.log('\n📋 Sample Items (Top 5 by frequency, 3 items each):');
        const topDataIds = Object.entries(byDataId)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, 5);
        
        topDataIds.forEach(([dataId, issues]) => {
            console.log(`\n   Parameter ${dataId} (${issues.length} total instances):`);
            issues.slice(0, 3).forEach(issue => {
                console.log(`      ${issue.sourceType} #${issue.sourceId} (${issue.sourceName})`);
                console.log(`         Trait Code: ${issue.code} (${issue.codeName || 'Unknown'})`);
                console.log(`         Value: ${issue.value}`);
                console.log(`         Description: ${issue.description || 'N/A'}`);
            });
            if (issues.length > 3) {
                console.log(`      ... and ${issues.length - 3} more instances`);
            }
        });
        
        if (!showFullDetails) {
            console.log(`\n💡 Tip: Use --report-unknown-full for complete detailed output`);
        }
        
        console.log('\n' + '='.repeat(80));
    }
} else {
    console.log(`   ✅ 0 unknown parameters`);
}

// Ignored Data ID/Value Detection (independent section)
// This detects when traits show a code name (e.g., "Ex-Parameter") but ignore dataId and value
const ignoredDataIdValue = detectedInferredData.filter(i => i.type === 'ignored_data_id_value');
console.log(`\n🔍 Ignored Data ID/Value:`);
if (ignoredDataIdValue.length > 0) {
    console.log(`   ⚠️  ${ignoredDataIdValue.length} instances`);
    
    // Detailed report (only shown with --report-ignored flag)
    // Use --report-ignored-full for complete detailed output
    if (process.argv.includes('--report-ignored') || process.argv.includes('--detailed-ignored')) {
        const showFullDetails = process.argv.includes('--report-ignored-full') || process.argv.includes('--full');
        
        console.log(`\n${'='.repeat(80)}`);
        console.log(`IGNORED DATA ID/VALUE - ${showFullDetails ? 'FULL DETAILED' : 'SUMMARY'} REPORT`);
        console.log('='.repeat(80));
        
        // Group by source type
        const bySourceType = {};
        ignoredDataIdValue.forEach(issue => {
            if (!bySourceType[issue.sourceType]) {
                bySourceType[issue.sourceType] = [];
            }
            bySourceType[issue.sourceType].push(issue);
        });
        
        // Group by code/codeName
        const byCode = {};
        ignoredDataIdValue.forEach(issue => {
            const key = `${issue.code} (${issue.codeName})`;
            if (!byCode[key]) {
                byCode[key] = [];
            }
            byCode[key].push(issue);
        });
        
        // Display summary by source type
        console.log('\n📊 Summary by Source Type:');
        Object.entries(bySourceType)
            .sort((a, b) => b[1].length - a[1].length)
            .forEach(([sourceType, issues]) => {
                console.log(`   ${sourceType}: ${issues.length} instances`);
            });
        
        // Display summary by trait code (top 10)
        console.log('\n📊 Summary by Trait Code (Top 10):');
        Object.entries(byCode)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, 10)
            .forEach(([codeName, issues]) => {
                console.log(`   ${codeName}: ${issues.length} instances`);
            });
        if (Object.keys(byCode).length > 10) {
            console.log(`   ... and ${Object.keys(byCode).length - 10} more trait codes`);
        }
        
        // Display statistics
        console.log('\n📈 Statistics:');
        console.log('─'.repeat(80));
        
        // Count by reason type
        const byReason = {};
        ignoredDataIdValue.forEach(issue => {
            const reason = issue.message || 'Unknown reason';
            const reasonType = reason.split(':')[0]; // Get first part before colon
            if (!byReason[reasonType]) {
                byReason[reasonType] = 0;
            }
            byReason[reasonType]++;
        });
        
        console.log('\nBy Reason Type:');
        Object.entries(byReason)
            .sort((a, b) => b[1] - a[1])
            .forEach(([reason, count]) => {
                console.log(`   ${reason}: ${count} instances`);
            });
        
        // Count unique dataIds
        const uniqueDataIds = new Set();
        ignoredDataIdValue.forEach(issue => {
            if (issue.dataId !== undefined && issue.dataId !== null) {
                uniqueDataIds.add(issue.dataId);
            }
        });
        
        // Count unique values
        const uniqueValues = new Set();
        ignoredDataIdValue.forEach(issue => {
            if (issue.value !== undefined && issue.value !== null) {
                uniqueValues.add(issue.value);
            }
        });
        
        console.log(`\nUnique Data IDs: ${uniqueDataIds.size}`);
        console.log(`Unique Values: ${uniqueValues.size}`);
        
        // Show most common dataIds (top 10)
        const dataIdCounts = {};
        ignoredDataIdValue.forEach(issue => {
            if (issue.dataId !== undefined && issue.dataId !== null) {
                if (!dataIdCounts[issue.dataId]) {
                    dataIdCounts[issue.dataId] = 0;
                }
                dataIdCounts[issue.dataId]++;
            }
        });
        
        console.log('\nMost Common Data IDs (Top 10):');
        Object.entries(dataIdCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .forEach(([dataId, count]) => {
                console.log(`   Data ID ${dataId}: ${count} instances`);
            });
        
        // Show sample items per source type (top 5 sources, top 3 items each)
        console.log('\n📋 Sample Items (Top 5 Sources, 3 items each):');
        console.log('─'.repeat(80));
        
        Object.entries(bySourceType)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, 5)
            .forEach(([sourceType, issues]) => {
                console.log(`\n${sourceType.toUpperCase()} (${issues.length} total instances):`);
                
                // Group by source ID
                const bySourceId = {};
                issues.forEach(issue => {
                    const key = `${issue.sourceId} - ${issue.sourceName}`;
                    if (!bySourceId[key]) {
                        bySourceId[key] = [];
                    }
                    bySourceId[key].push(issue);
                });
                
                // Show top 3 source IDs with most issues
                Object.entries(bySourceId)
                    .sort((a, b) => b[1].length - a[1].length)
                    .slice(0, 3)
                    .forEach(([sourceKey, sourceIssues]) => {
                        const [sourceId, sourceName] = sourceKey.split(' - ');
                        console.log(`  ${sourceType} #${sourceId} (${sourceName}) - ${sourceIssues.length} traits:`);
                        
                        // Show first 3 traits
                        sourceIssues.slice(0, 3).forEach((issue, idx) => {
                            const dataInfo = [];
                            if (issue.dataId !== undefined && issue.dataId !== null) dataInfo.push(`dataId:${issue.dataId}`);
                            if (issue.value !== undefined && issue.value !== null) dataInfo.push(`value:${issue.value}`);
                            console.log(`    - Trait #${issue.traitIndex || 'N/A'}: ${issue.codeName} (${dataInfo.join(', ')})`);
                        });
                        if (sourceIssues.length > 3) {
                            console.log(`    ... and ${sourceIssues.length - 3} more traits`);
                        }
                    });
                
                if (Object.keys(bySourceId).length > 3) {
                    console.log(`  ... and ${Object.keys(bySourceId).length - 3} more ${sourceType} items`);
                }
            });
        
        // Full detailed report (only if --report-ignored-full flag is used)
        if (showFullDetails) {
            console.log(`\n${'='.repeat(80)}`);
            console.log('FULL DETAILED REPORT BY SOURCE TYPE');
            console.log('='.repeat(80));
            
            Object.entries(bySourceType)
                .sort((a, b) => b[1].length - a[1].length)
                .forEach(([sourceType, issues]) => {
                    console.log(`\n${'='.repeat(80)}`);
                    console.log(`${sourceType.toUpperCase()} (${issues.length} instances)`);
                    console.log('='.repeat(80));
                    
                    // Group by source ID for better organization
                    const bySourceId = {};
                    issues.forEach(issue => {
                        const key = `${issue.sourceId} - ${issue.sourceName}`;
                        if (!bySourceId[key]) {
                            bySourceId[key] = [];
                        }
                        bySourceId[key].push(issue);
                    });
                    
                    Object.entries(bySourceId)
                        .sort((a, b) => {
                            // Sort by source ID (numeric)
                            const idA = parseInt(a[0].split(' - ')[0]);
                            const idB = parseInt(b[0].split(' - ')[0]);
                            return idA - idB;
                        })
                        .forEach(([sourceKey, sourceIssues]) => {
                            const [sourceId, sourceName] = sourceKey.split(' - ');
                            console.log(`\n  ${sourceType} #${sourceId} (${sourceName}):`);
                            console.log(`  ${'-'.repeat(76)}`);
                            
                            sourceIssues.forEach((issue, idx) => {
                                console.log(`    ${idx + 1}. Trait #${issue.traitIndex !== undefined ? issue.traitIndex : 'N/A'}`);
                                console.log(`       Code: ${issue.code !== undefined ? issue.code : 'N/A'} (${issue.codeName || 'Unknown'})`);
                                if (issue.dataId !== undefined && issue.dataId !== null) {
                                    console.log(`       Data ID: ${issue.dataId}`);
                                }
                                if (issue.value !== undefined && issue.value !== null) {
                                    console.log(`       Value: ${issue.value}`);
                                }
                                console.log(`       Description: ${issue.description || '(empty)'}`);
                                console.log(`       Reason: ${issue.message || 'Data ignored'}`);
                                console.log(`       Location: ${issue.location || 'N/A'}`);
                                if (idx < sourceIssues.length - 1) {
                                    console.log('');
                                }
                            });
                        });
                });
        } else {
            console.log(`\n💡 Tip: Use --report-ignored-full for complete detailed output`);
        }
        
        console.log('\n' + '='.repeat(80));
    }
} else {
    console.log(`   ✅ 0 instances`);
}


// ============================================================================
// Process supplementary sections (actors, classes, locations, etc.)
// ============================================================================

// Process actors data
let processedActors = [];
const actorsFile = path.join(dataDir, 'Actors.json');
if (fs.existsSync(actorsFile)) {
    console.log('  Processing actors...');
    const actorsRaw = JSON.parse(fs.readFileSync(actorsFile, 'utf8'));
    processedActors = actorsRaw
        .filter(a => a !== null && a.name && a.name.trim() !== '')
        .map(a => {
            const note = translateNote(a.note || '', skillsData, statesData, 'actor', a.id);
            const actorName = translateSimpleString(a.name);
            const nickname = translateSimpleString(a.nickname || '');
            const profile = translateSimpleString(a.profile || '');
            return {
                id: a.id,
                name: actorName,
                japaneseName: containsJapanese(a.name) && a.name !== actorName ? a.name : undefined,
                nickname: nickname,
                japaneseNickname: a.nickname && containsJapanese(a.nickname) && a.nickname !== nickname ? a.nickname : undefined,
                profile: profile,
                japaneseProfile: a.profile && containsJapanese(a.profile) && a.profile !== profile ? a.profile : undefined,
                classId: a.classId,
                initialLevel: a.initialLevel,
                maxLevel: a.maxLevel,
                characterName: a.characterName || '',
                characterIndex: a.characterIndex || 0,
                faceName: a.faceName || '',
                faceIndex: a.faceIndex || 0,
                equips: a.equips || [],
                note: note
            };
        });
}

// Process classes data
let processedClasses = [];
const classesFile = path.join(dataDir, 'Classes.json');
if (fs.existsSync(classesFile)) {
    console.log('  Processing classes...');
    const classesRaw = JSON.parse(fs.readFileSync(classesFile, 'utf8'));
    processedClasses = classesRaw
        .filter(c => c !== null && c.name && c.name.trim() !== '')
        .map(c => {
            const note = translateNote(c.note || '', skillsData, statesData, 'class', c.id);
            const className = translateSimpleString(c.name);
            return {
                id: c.id,
                name: className,
                japaneseName: containsJapanese(c.name) && c.name !== className ? c.name : undefined,
                expParams: c.expParams || [],
                params: c.params || [],
                traits: (c.traits || []).map(t => ({ code: t.code, dataId: t.dataId, value: t.value })),
                learnings: (c.learnings || []).map(l => ({ level: l.level, skillId: l.skillId })),
                note: note
            };
        });
}

// Process locations (MapInfos) data
let processedLocations = [];
const mapInfosFile = path.join(dataDir, 'MapInfos.json');
if (fs.existsSync(mapInfosFile)) {
    console.log('  Processing locations...');
    const mapInfosRaw = JSON.parse(fs.readFileSync(mapInfosFile, 'utf8'));
    processedLocations = mapInfosRaw
        .filter(m => m !== null && m.name && m.name.trim() !== '')
        .map(m => {
            const displayName = translateSimpleString(m.name);
            return {
                id: m.id,
                name: displayName,
                japaneseName: containsJapanese(m.name) && m.name !== displayName ? m.name : undefined,
                displayName: displayName,
                parentId: m.parentId || 0,
                order: m.order || 0
            };
        });
}

// Process common events data
let processedCommonEvents = [];
if (commonEventsData) {
    console.log('  Processing common events...');
    processedCommonEvents = commonEventsData
        .filter(ce => ce !== null && ce.name && ce.name.trim() !== '')
        .map(ce => {
            const rawName = ce.name;
            const translatedName = containsJapanese(rawName) ? (commonEventTranslations[rawName] || translateSimpleString(rawName)) : rawName;
            const textCommands = (ce.list || [])
                .filter(cmd => cmd.code === 401 || cmd.code === 108 || cmd.code === 408)
                .map(cmd => {
                    const rawText = Array.isArray(cmd.parameters) ? (cmd.parameters[0] || '') : '';
                    const translated = translateSimpleString(rawText);
                    return {
                        code: cmd.code,
                        text: translated,
                        japaneseText: containsJapanese(rawText) && rawText !== translated ? rawText : undefined
                    };
                })
                .filter(cmd => cmd.text && cmd.text.trim() !== '');
            return {
                id: ce.id,
                name: translatedName,
                japaneseName: containsJapanese(rawName) && rawName !== translatedName ? rawName : undefined,
                trigger: ce.trigger || 0,
                switchId: ce.switchId || 0,
                list: textCommands
            };
        });
}

// Process troops data
let processedTroops = [];
const troopsFile = path.join(dataDir, 'Troops_fixed.json');
const troopsFallback = path.join(dataDir, 'Troops.json');
const troopsSource = fs.existsSync(troopsFile) ? troopsFile : (fs.existsSync(troopsFallback) ? troopsFallback : null);
if (troopsSource) {
    console.log('  Processing troops...');
    let troopsRaw;
    try {
        troopsRaw = JSON.parse(fs.readFileSync(troopsSource, 'utf8'));
    } catch (e) {
        console.warn('  Warning: Failed to parse troops JSON: ' + e.message);
        troopsRaw = [];
    }
    processedTroops = troopsRaw
        .filter(t => t !== null && t.name && t.name.trim() !== '')
        .map(t => {
            const troopName = translateSimpleString(t.name);
            return {
                id: t.id,
                name: troopName,
                japaneseName: containsJapanese(t.name) && t.name !== troopName ? t.name : undefined,
                members: (t.members || []).map(m => ({ enemyId: m.enemyId, x: m.x, y: m.y, hidden: m.hidden })),
                pageCount: (t.pages || []).length
            };
        });
}

// Process scripts data (_scripts.txt)
let processedScripts = [];
const scriptsFile = path.join(dataDir, '_scripts.txt');
if (fs.existsSync(scriptsFile)) {
    console.log('  Processing scripts...');
    const scriptLines = fs.readFileSync(scriptsFile, 'utf8').split('\n');
    let scriptId = 0;
    processedScripts = scriptLines
        .map(line => line.replace(/\r$/, '').trim())
        .filter(line => line.length > 0)
        .map(line => {
            scriptId++;
            const colonIdx = line.indexOf(':');
            let sourceName = line;
            let rest = '';
            if (colonIdx !== -1) {
                sourceName = line.substring(0, colonIdx).trim();
                rest = line.substring(colonIdx + 1).trim();
            }
            const colonIdx2 = rest.indexOf(':');
            let scriptType = '';
            let content = rest;
            if (colonIdx2 !== -1) {
                scriptType = rest.substring(0, colonIdx2).trim();
                content = rest.substring(colonIdx2 + 1).trim();
            }
            return {
                id: scriptId,
                sourceName,
                scriptType,
                content
            };
        });
}

// Process developer comments (_comments.txt)
let processedComments = [];
const commentsFile = path.join(dataDir, '_comments.txt');
if (fs.existsSync(commentsFile)) {
    console.log('  Processing developer comments...');
    const commentLines = fs.readFileSync(commentsFile, 'utf8').split('\n');
    let commentId = 0;
    processedComments = commentLines
        .map(line => line.replace(/\r$/, '').trim())
        .filter(line => line.length > 0)
        .map(line => {
            commentId++;
            const commentMarker = '- Comment:';
            const markerIdx = line.indexOf(commentMarker);
            let context = line;
            let text = '';
            if (markerIdx !== -1) {
                context = line.substring(0, markerIdx).trim();
                text = line.substring(markerIdx + commentMarker.length).trim();
            }
            const translatedText = translateSimpleString(text);
            return {
                id: commentId,
                context,
                text: translatedText,
                japaneseText: containsJapanese(text) && text !== translatedText ? text : undefined
            };
        });
}

    return {
        skills: processedSkills,
        states: processedStates,
        weapons: processedWeapons,
        armors: processedArmors,
        enemies: processedEnemies,
        items: processedItems,
        elements: processedElements,
        actors: processedActors,
        classes: processedClasses,
        locations: processedLocations,
        commonEvents: processedCommonEvents,
        troops: processedTroops,
        scripts: processedScripts,
        comments: processedComments
    };
}

function main() {
    const games = ['bs1', 'bs2', 'rrw'];
    const allGamesData = {};

    for (const gameId of games) {
        const gameData = processGameData(gameId);
        if (gameData) {
            allGamesData[gameId] = gameData;
        }
    }

    // Apply the same manual translation coverage to supplementary and mixed
    // strings that are assembled after the primary entity passes.
    const preserveKey = /japanese|originalJapanese|battlerName|faceName|characterName|formula/i;
    const translateSupplementaryStrings = (value, key = '') => {
        if (typeof value === 'string') return preserveKey.test(key) ? value : translateSimpleString(value);
        if (Array.isArray(value)) return value.map(item => translateSupplementaryStrings(item, key));
        if (!value || typeof value !== 'object') return value;
        return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [
            childKey,
            translateSupplementaryStrings(childValue, childKey)
        ]));
    };
    Object.keys(allGamesData).forEach(gameId => {
        allGamesData[gameId] = translateSupplementaryStrings(allGamesData[gameId]);
    });

    // Write combined JSON file
    fs.writeFileSync(path.join(__dirname, 'processed-data.json'), JSON.stringify(allGamesData, null, 2));

    // Generate combined data.js file for client-side use
    const dataJsContent = `const gamesData = ${JSON.stringify(allGamesData)};`;
    fs.writeFileSync(path.join(__dirname, 'data.js'), dataJsContent);
    console.log('\n✓ Saved all games data to processed-data.json and data.js');
}

main();
