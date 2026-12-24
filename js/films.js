/* Everything you may want to change is in this file: titles, clients, your role, the one-line note.
   ar = shape of the film, secs = length, role = what you did on it. */
window.ROLE = "Edit, motion graphics";

window.FILMS = {
  "m-8":            { title: "M-8 mixer", client: "Audio Array", secs: 32, ar: "16/9", note: "Ten features in 32 seconds. Two circle wipes in the brand's own red carry you from the desk to the strings." },
  "ah-40-sl":       { title: "AH-40-SL headphones", client: "Audio Array", secs: 27, ar: "16/9", note: "The 40 mm driver opens up layer by layer, so the sound claim has something to show." },
  "ai-04":          { title: "AI-04 audio interface", client: "Audio Array", secs: 30, ar: "16/9", note: "A red box on a dark set. The name comes up from behind it, then a red wipe opens on the studio." },
  "be-4":           { title: "BE-4 mixer", client: "Audio Array", secs: 34, ar: "16/9", note: "Orange lines run from the mixer to every device, so routing explains itself." },
  "am-s2":          { title: "AM-S2 speakers", client: "Audio Array", secs: 38, ar: "16/9", note: "Story first: a late-night desk, then the speakers take over the room." },
  "ai-13":          { title: "AI-13 mixer", client: "Audio Array", secs: 37, ar: "16/9", note: "Dark on dark. Only the knobs and the type catch the light." },
  "am-w24":         { title: "AM-W24 wireless mic", client: "Audio Array", secs: 29, ar: "16/9", note: "A white studio and one tiny mic. The words pass behind it." },

  "x49-fan":        { title: "X49 pocket fan", client: "One94Store on Amazon", secs: 43, ar: "16/9", note: "Maroon from the fan, cream from the box. The two colours trade places at every feature." },
  "carplay":        { title: "Wireless CarPlay adapter", client: "Wibrion on Amazon", secs: 37, ar: "16/9", note: "Black, white and one green, the same green as the light on the adapter." },
  "grooming-kit":   { title: "12-in-1 grooming kit", client: "Wibrion on Amazon", secs: 24, ar: "16/9", note: "Opens on the problem, \u201cStop buying 5 different devices\u201d, then goes through the heads one by one." },
  "zoomy-treats":   { title: "Zoomy Treats", client: "Pawr", secs: 26, ar: "16/9", note: "The type runs around the bowl while raw turns into freeze-dried." },
  "spot-cleaner":   { title: "Spot cleaner", client: "NexLev", secs: 36, ar: "16/9", note: "Sofa, carpet, mattress, rug, car seat: five surfaces in six seconds." },

  "herbal-deck":    { title: "Brand presentation", client: "Herbal Tribe", secs: 21, ar: "9/16", note: "A slide deck that behaves like a film: it tilts, scrolls and folds into the product." },
  "biryani":        { title: "Everything else is ok-ok", client: "Rewa Rice", secs: 20, ar: "9/16", note: "Fries, pizza, noodles. Each one is ok-ok, and rice gets the punchline every time." },
  "herb-by-herb":   { title: "Skin gummies, herb by herb", client: "Herbal Tribe", secs: 18, ar: "9/16", note: "A finger swipes, and the colour, the herb and the pack change with it." },
  "warmex":         { title: "PTC room heater", client: "Warmex", secs: 14, ar: "9/16", note: "Three slices of one kitchen, then a slow turn around the heater. Finished in 4K." },
  "crawl":          { title: "Agency teaser", client: "Crawl Digitally", secs: 25, ar: "9/16", note: "Five brands, one wall of cards, and type that tumbles into the logo." },
  "face-wash":      { title: "Brightening face wash", client: "Cristello", secs: 22, ar: "9/16", note: "White on white, with the copper drop as the only colour." },
  "rewa-banner":    { title: "Cravings", client: "Rewa Rice", secs: 10, ar: "1080/300", note: "The bowls land inside the name." },
  "cristello-banner": { title: "Sunscreen", client: "Cristello", secs: 8, ar: "1080/300", note: "Product shots slide open in the middle of the word." },

  "khaleeji":       { title: "Khaleeji perfume", client: "World Golden Perfumes", secs: 32, ar: "9/16", note: "Gold type and drawn light follow the speaker. The scent notes appear around the bottle." },
  "ferrygrow":      { title: "Gold eye patches", client: "FerryGrow", secs: 25, ar: "9/16", note: "Tired days in black and white. Colour starts at \u201cIt's time to wake\u201d." },
  "khushboo":       { title: "Khushiyon ki khushboo", client: "Rewa Rice", secs: 28, ar: "9/16", note: "Warm light, a clay pot and one line of Hindi. The food does the talking." },
  "interviewer-iq": { title: "Interview training app", client: "InterviewerIQ", secs: 33, ar: "9/16", note: "The creator asks the question and the app screens answer it." },
  "stack-royale":   { title: "Before the opening", client: "The Stack Royale", secs: 12, ar: "9/16", note: "25 cuts in 12 seconds, black and white against colour." }
};

/* the reel: film, start, end */
window.REEL = {
  wide: [["m-8",0,1.333],["ah-40-sl",1.333,2.733],["herbal-deck",2.733,4.233],["x49-fan",4.233,5.567],["spot-cleaner",5.567,7.3],["be-4",7.3,8.8],["zoomy-treats",8.8,10.3],["khaleeji",10.3,11.633],["am-s2",11.633,12.633],["grooming-kit",12.633,13.633],["ai-04",13.633,15.2]],
  tall: [["m-8",0,1.2],["herbal-deck",1.2,2.8],["ah-40-sl",2.8,4],["khaleeji",4,5.333],["biryani",5.333,6.667],["warmex",6.667,7.867],["x49-fan",7.867,9.067],["ferrygrow",9.067,10.267],["crawl",10.267,11.6],["herb-by-herb",11.6,12.8],["ai-04",12.8,13.367]]
};

/* the M-8 breakdown: second it starts, heading, what is going on */
window.CUTS = [
  [0,     "The name comes from behind",  "The mixer rises out of black. Then the title slides up behind it, so the product stays in front."],
  [3.7,   "8 channels",                  "A blur push lands on the desk, and a sound wave starts moving behind it."],
  [5.93,  "6 analogue, 2 digital inputs","First circle wipe. The cables light up while the inputs are named."],
  [8.07,  "Second circle wipe",          "Same move, same red. This time it opens on the strings."],
  [9.33,  "48V phantom power",           "Cut wide on the same guitar. The label carries over the cut, so the eye has something to hold."],
  [10.23, "Multiple device connectivity","Neon lines trace each connection instead of an arrow."],
  [12.07, "A breath",                    "Two seconds with no words. A hand on the knobs."],
  [14.5,  "Flexible audio routing",      "Back to the top shot. You already know this desk, so the text is quick to read."],
  [16.67, "99 DSP effects",              "Light ribbons circle the display, then the camera pushes in on the number."],
  [18.9,  "Hi-Z, low cut, 3-band EQ",    "The feature text now stays in one place, so nobody has to hunt for it."],
  [21.03, "USB-C power",                 "One close-up, one action: the plug goes in."],
  [23.2,  "Real-time monitoring",        "The desk and the blue wave from the start come back."],
  [25.4,  "Podcast, stream, studio",     "Three uses, three cuts, 0.7 seconds each. The fastest part of the film."],
  [27.53, "Slow down",                   "The product alone, with one sweep of light."],
  [29.87, "Logo",                        "White card, two seconds, done."]
];
window.CUT_TEXT = [[1.9,3.65,"Audio Array M-8"],[4.4,5.9,"8-channel hybrid mixer"],[6.4,8.0,"6 analogue, 2 digital"],[9.0,10.2,"48V phantom power"],[10.5,12.05,"Multiple device connectivity"],[14.9,16.65,"Flexible audio routing"],[16.9,18.88,"99 DSP effects"],[19.4,21.0,"Hi-Z, low cut, 3-band EQ"],[21.1,23.15,"USB-C power supply"],[23.5,25.35,"Real-time monitoring"],[25.6,27.5,"Multiple use cases"],[29.95,31.9,"Logo"]];
window.CUT_PICS = [0,3.7,5.93,8.07,9.33,10.23,12.07,14.5,16.67,18.9,21.03,23.2,25.4,26.1,26.83,27.53,29.87,32];
window.CUT_WIPES = [5.93,8.07];
/* loudness of the M-8 soundtrack, measured from the film */
window.WAVE = [2,5,4,5,4,4,4,6,8,5,8,30,11,6,8,9,10,12,13,14,13,19,80,94,72,53,31,27,29,23,27,23,27,37,23,21,33,21,27,29,19,29,24,18,83,92,74,47,17,29,25,15,29,22,24,34,20,22,28,18,28,23,18,30,21,26,94,88,73,41,18,29,23,43,49,56,45,44,25,28,22,14,29,22,13,31,19,41,92,86,65,33,12,31,23,17,32,19,33,28,14,29,23,16,31,19,22,28,20,59,97,83,59,32,24,35,49,43,60,35,45,26,15,33,25,15,32,17,23,24,21,69,87,79,57,22,23,27,20,28,24,22,33,19,12,32,22,23,24,16,27,22,15,84,93,78,56,26,28,25,18,31,22,24,34,18,21,28,17,26,23,16,29,21,13,85,84,72,43,18,28,22,12,30,22,30,34,18,25,23,16,28,21,15,29,19,35,95,92,85,51,62,65,58,59,58,54,55,31,16,28,21,13,55,62,63,63,59,68,91,84,74,38,53,42,18,19,27,17,40,66,58,61,56,56,58,54,53,48,49,73,93,81,61,26,18,26,17,23,25,15,37,20,13,32,20,20,28,17,25,22,15,73,90,79,52,22,22,25,17,30,24,24,37,20,14,32,20,25,25,15,28,21,16,87,92,82,53,45,55,51,50,52,45,48,41,17,24,25,17,43,60,58,56,54,57,91,90,75,58,50,49,22,15,30,20,30,61,60,62,58,58,57,55,55,52,52,60,98,86,68,34,16,31,22,13,31,20,36,27,17,31,22,14,30,20,18,28,18,57,93,82,63,27,19,34,22,26,24,16,39,31,18,30,22,17,34,21,26,23,18,73,92,88,64,57,60,58,58,59,54,57,52,23,18,31,19,31,59,57,58,54,55,86,93,77,49,44,51,30,16,32,23,23,52,63,62,63,63,61,57,59,58,54,54,90,87,74,47,22,28,19,14,30,20,27,34,17,27,24,17,30,23,14,29,20,37,98,85,74,35,15,33,24,16,30,19,34,33,17,26,19,9,28,20,12,30,18,51,95,83,87,58,56,59,55,57,52,54,57,28,19,32,23,17,60,64,63,59,61,79,94,84,72,47,50,43,16,26,25,21,51,63,61,61,58,59,57,57,57,53,55,83,89,78,54,28,34,51,46,61,41,32,37,18,18,35,23,25,26,20,34,23,18,87,91,75,49,16,30,26,17,29,21,25,48,27,26,26,23,29,24,26,42,32,34,85,95,79,52,65,62,54,56,57,48,60,93,82,73,42,27,48,61,59,59,58,64,99,84,65,50,44,42,24,23,37,23,56,94,91,71,58,64,63,58,58,54,54,68,92,81,63,30,24,60,62,61,62,58,74,88,82,70,52,60,57,55,58,54,52,79,91,88,68,55,58,55,52,49,47,48,81,87,76,50,22,23,26,17,26,22,16,46,48,39,23,14,13,7];
