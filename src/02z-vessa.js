/* 02z. Vessa's potion stall in Emberwatch (2D 096; the 3D audit, 8 Dec): she sells 2D's seven potions at 2D's prices, and buys the potions
   you've brewed for 1.5 times their usual value (never more than a gold under her own price). Her selling side is in 66-vessa.js. */
const POTAF=[['pot_heal',180],['pot_str',320],['pot_poison',260],['pot_swift',280],['pot_iron',320],['pot_napalm',420],['pot_zap',650]];
SHOPS.vessa={n:'Vessa\'s potion stall',who:'Vessa',sell:POTAF.map(([k,c])=>[k,c,1])};
LINES.Vessa=['Ash-bloom, ember salt... no, you can\'t have the recipe.','A good potion is worth ten swords out here.','Brewed something? I pay better than anyone for a good potion.'];
