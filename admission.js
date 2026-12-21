import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
import {mountCinematicWebGL,activeOpeningAnchors,cinematicProfile} from './cinematic-webgl.mjs';
const svgNS='http://www.w3.org/2000/svg';
// Original OFL Barlow Condensed Bold vector outlines generated from the retained
// project font, normalized to a shared title viewBox. The same scroll clock
// drives both actual drawing and one physical source-to-destination ribbon.
const inscribedGlyphs=[{"d":"M78.48 66.79V82.19Q78.48 82.98 77.92 83.54Q77.37 84.1 76.57 84.1H56.73Q55.94 84.1 55.94 84.89V174.1Q55.94 174.89 55.38 175.44Q54.83 176 54.03 176H35.46Q34.67 176 34.11 175.44Q33.56 174.89 33.56 174.1V84.89Q33.56 84.1 32.76 84.1H13.71Q12.92 84.1 12.37 83.54Q11.81 82.98 11.81 82.19V66.79Q11.81 66 12.37 65.44Q12.92 64.89 13.71 64.89H76.57Q77.37 64.89 77.92 65.44Q78.48 66 78.48 66.79Z","x":43.66,"y":122.03,"row":0},{"d":"M131.02 64.89H149.59Q150.38 64.89 150.94 65.44Q151.49 66 151.49 66.79V174.1Q151.49 174.89 150.94 175.44Q150.38 176 149.59 176H131.02Q130.22 176 129.67 175.44Q129.11 174.89 129.11 174.1V130.76Q129.11 129.97 128.32 129.97H112.44Q111.65 129.97 111.65 130.76V174.1Q111.65 174.89 111.1 175.44Q110.54 176 109.75 176H91.17Q90.38 176 89.83 175.44Q89.27 174.89 89.27 174.1V66.79Q89.27 66 89.83 65.44Q90.38 64.89 91.17 64.89H109.75Q110.54 64.89 111.1 65.44Q111.65 66 111.65 66.79V109.97Q111.65 110.76 112.44 110.76H128.32Q129.11 110.76 129.11 109.97V66.79Q129.11 66 129.67 65.44Q130.22 64.89 131.02 64.89Z","x":118.86,"y":122.03,"row":0},{"d":"M221.81 84.1H188.63Q187.84 84.1 187.84 84.89V109.97Q187.84 110.76 188.63 110.76H207.68Q208.48 110.76 209.03 111.32Q209.59 111.87 209.59 112.67V128.06Q209.59 128.86 209.03 129.41Q208.48 129.97 207.68 129.97H188.63Q187.84 129.97 187.84 130.76V156Q187.84 156.79 188.63 156.79H221.81Q222.6 156.79 223.16 157.35Q223.71 157.9 223.71 158.7V174.1Q223.71 174.89 223.16 175.44Q222.6 176 221.81 176H167.37Q166.57 176 166.02 175.44Q165.46 174.89 165.46 174.1V66.79Q165.46 66 166.02 65.44Q166.57 64.89 167.37 64.89H221.81Q222.6 64.89 223.16 65.44Q223.71 66 223.71 66.79V82.19Q223.71 82.98 223.16 83.54Q222.6 84.1 221.81 84.1Z","x":191.85,"y":122.03,"row":0},{"d":"M300.97 173.29 265.68 6.44 265.43 5.45Q265.43 3.23 268.14 3.23H299.98Q302.95 3.23 303.19 5.94L320.22 114.54Q320.47 115.53 320.96 115.53Q321.46 115.53 321.7 114.54L338.24 5.94Q338.49 3.23 341.45 3.23H372.3Q375.51 3.23 374.77 6.44L339.23 173.29Q338.73 176 336.02 176H304.18Q301.47 176 300.97 173.29Z","x":317.81,"y":92.08,"row":1},{"d":"M460.66 173.29 456.71 149.59Q456.71 148.36 455.23 148.36H423.89Q422.41 148.36 422.41 149.59L418.46 173.29Q418.21 176 415.25 176H386.37Q383.16 176 383.9 172.79L420.18 5.94Q420.68 3.23 423.39 3.23H456.71Q459.43 3.23 459.92 5.94L495.96 172.79L496.2 173.78Q496.2 176 493.49 176H463.87Q460.91 176 460.66 173.29ZM428.33 121.45H450.54Q451.78 121.45 451.53 120.22L439.93 52.84Q439.68 52.1 439.19 52.1Q438.7 52.1 438.45 52.84L427.34 120.22Q427.34 121.45 428.33 121.45Z","x":437.55,"y":92.08,"row":1},{"d":"M583.82 3.23H612.46Q613.69 3.23 614.55 4.09Q615.42 4.96 615.42 6.19V173.04Q615.42 174.27 614.55 175.14Q613.69 176 612.46 176H579.88Q577.41 176 576.67 173.53L546.06 78.01Q545.81 77.27 545.2 77.4Q544.58 77.52 544.58 78.26L544.83 173.04Q544.83 174.27 543.96 175.14Q543.1 176 541.87 176H513.23Q512 176 511.14 175.14Q510.27 174.27 510.27 173.04V6.19Q510.27 4.96 511.14 4.09Q512 3.23 513.23 3.23H545.57Q548.04 3.23 548.78 5.7L579.63 101.21Q579.88 101.95 580.49 101.83Q581.11 101.71 581.11 100.97L580.86 6.19Q580.86 4.96 581.73 4.09Q582.59 3.23 583.82 3.23Z","x":560.31,"y":92.08,"row":1},{"d":"M637.14 173.04V6.19Q637.14 4.96 638 4.09Q638.86 3.23 640.1 3.23H668.98Q670.21 3.23 671.07 4.09Q671.94 4.96 671.94 6.19V173.04Q671.94 174.27 671.07 175.14Q670.21 176 668.98 176H640.1Q638.86 176 638 175.14Q637.14 174.27 637.14 173.04Z","x":653.53,"y":92.08,"row":1},{"d":"M690.45 132.81V125.65Q690.45 124.42 691.31 123.55Q692.18 122.69 693.41 122.69H721.8Q723.03 122.69 723.89 123.55Q724.76 124.42 724.76 125.65V131.08Q724.76 138.73 728.71 143.42Q732.66 148.11 738.58 148.11Q744.5 148.11 748.45 143.67Q752.4 139.22 752.4 132.07Q752.4 124.66 747.46 119.36Q742.53 114.05 728.21 103.68Q715.87 94.8 708.22 87.89Q700.57 80.98 695.14 70.86Q689.71 60.74 689.71 47.41Q689.71 26.43 702.79 13.84Q715.87 1.25 737.34 1.25Q759.06 1.25 772.27 14.33Q785.47 27.42 785.47 48.64V54.57Q785.47 55.8 784.61 56.66Q783.75 57.53 782.51 57.53H754.13Q752.89 57.53 752.03 56.66Q751.17 55.8 751.17 54.57V47.9Q751.17 40.25 747.34 35.68Q743.52 31.12 737.34 31.12Q731.42 31.12 727.72 35.44Q724.02 39.76 724.02 47.41Q724.02 54.81 728.71 60.49Q733.4 66.17 747.22 76.29Q762.52 87.64 770.29 94.67Q778.07 101.71 782.39 110.22Q786.71 118.74 786.71 130.59Q786.71 152.31 773.38 165.14Q760.05 177.97 738.33 177.97Q724.02 177.97 713.16 172.3Q702.3 166.62 696.37 156.38Q690.45 146.14 690.45 132.81Z","x":735.65,"y":92.08,"row":1},{"d":"M868.4 3.23H897.28Q898.52 3.23 899.38 4.09Q900.24 4.96 900.24 6.19V173.04Q900.24 174.27 899.38 175.14Q898.52 176 897.28 176H868.4Q867.17 176 866.31 175.14Q865.44 174.27 865.44 173.04V105.66Q865.44 104.42 864.21 104.42H839.53Q838.29 104.42 838.29 105.66V173.04Q838.29 174.27 837.43 175.14Q836.57 176 835.33 176H806.45Q805.22 176 804.36 175.14Q803.49 174.27 803.49 173.04V6.19Q803.49 4.96 804.36 4.09Q805.22 3.23 806.45 3.23H835.33Q836.57 3.23 837.43 4.09Q838.29 4.96 838.29 6.19V73.32Q838.29 74.56 839.53 74.56H864.21Q865.44 74.56 865.44 73.32V6.19Q865.44 4.96 866.31 4.09Q867.17 3.23 868.4 3.23Z","x":849.5,"y":92.08,"row":1},{"d":"M921.96 173.04V6.19Q921.96 4.96 922.83 4.09Q923.69 3.23 924.93 3.23H953.8Q955.04 3.23 955.9 4.09Q956.77 4.96 956.77 6.19V173.04Q956.77 174.27 955.9 175.14Q955.04 176 953.8 176H924.93Q923.69 176 922.83 175.14Q921.96 174.27 921.96 173.04Z","x":938.35,"y":92.08,"row":1},{"d":"M1052.28 3.23H1080.91Q1082.15 3.23 1083.01 4.09Q1083.88 4.96 1083.88 6.19V173.04Q1083.88 174.27 1083.01 175.14Q1082.15 176 1080.91 176H1048.33Q1045.87 176 1045.13 173.53L1014.52 78.01Q1014.27 77.27 1013.66 77.4Q1013.04 77.52 1013.04 78.26L1013.29 173.04Q1013.29 174.27 1012.42 175.14Q1011.56 176 1010.32 176H981.69Q980.46 176 979.6 175.14Q978.73 174.27 978.73 173.04V6.19Q978.73 4.96 979.6 4.09Q980.46 3.23 981.69 3.23H1014.03Q1016.5 3.23 1017.24 5.7L1048.09 101.21Q1048.33 101.95 1048.95 101.83Q1049.57 101.71 1049.57 100.97L1049.32 6.19Q1049.32 4.96 1050.19 4.09Q1051.05 3.23 1052.28 3.23Z","x":1028.77,"y":92.08,"row":1},{"d":"M1103.13 131.33V47.9Q1103.13 26.68 1116.58 13.96Q1130.03 1.25 1152.24 1.25Q1174.46 1.25 1188.03 14.09Q1201.61 26.92 1201.61 48.15V57.53Q1201.61 58.76 1200.74 59.63Q1199.88 60.49 1198.65 60.49H1169.77Q1168.53 60.49 1167.67 59.63Q1166.81 58.76 1166.81 57.53V47.65Q1166.81 40.25 1162.86 35.68Q1158.91 31.12 1152.24 31.12Q1145.83 31.12 1141.88 35.68Q1137.93 40.25 1137.93 47.65V131.57Q1137.93 138.98 1141.88 143.54Q1145.83 148.11 1152.24 148.11Q1158.91 148.11 1162.86 143.54Q1166.81 138.98 1166.81 131.57V111.83Q1166.81 110.59 1165.57 110.59H1154.71Q1153.48 110.59 1152.61 109.73Q1151.75 108.87 1151.75 107.63V85.66Q1151.75 84.43 1152.61 83.57Q1153.48 82.7 1154.71 82.7H1198.65Q1199.88 82.7 1200.74 83.57Q1201.61 84.43 1201.61 85.66V131.33Q1201.61 152.55 1188.03 165.26Q1174.46 177.97 1152.24 177.97Q1130.03 177.97 1116.58 165.26Q1103.13 152.55 1103.13 131.33Z","x":1150.06,"y":92.08,"row":1},{"d":"M185.77 362.99V353.54Q185.77 351.91 186.91 350.77Q188.05 349.63 189.68 349.63H227.15Q228.78 349.63 229.92 350.77Q231.06 351.91 231.06 353.54V360.71Q231.06 370.8 236.27 377Q241.48 383.19 249.3 383.19Q257.12 383.19 262.34 377.32Q267.55 371.46 267.55 362.01Q267.55 352.23 261.03 345.23Q254.52 338.23 235.62 324.54Q219.33 312.81 209.23 303.69Q199.13 294.57 191.96 281.21Q184.8 267.85 184.8 250.26Q184.8 222.57 202.06 205.95Q219.33 189.34 247.67 189.34Q276.34 189.34 293.78 206.6Q311.21 223.87 311.21 251.89V259.71Q311.21 261.34 310.06 262.48Q308.92 263.62 307.3 263.62H269.83Q268.2 263.62 267.06 262.48Q265.92 261.34 265.92 259.71V250.91Q265.92 240.81 260.87 234.79Q255.82 228.76 247.67 228.76Q239.86 228.76 234.97 234.46Q230.08 240.16 230.08 250.26Q230.08 260.03 236.27 267.53Q242.46 275.02 260.71 288.38Q280.91 303.37 291.17 312.65Q301.43 321.94 307.13 333.18Q312.83 344.42 312.83 360.05Q312.83 388.72 295.24 405.67Q277.65 422.61 248.98 422.61Q230.08 422.61 215.75 415.11Q201.41 407.62 193.59 394.1Q185.77 380.58 185.77 362.99Z","x":245.43,"y":309.23,"row":2},{"d":"M331.73 358.1V253.84Q331.73 224.52 349.65 206.93Q367.57 189.34 397.54 189.34Q427.51 189.34 445.6 206.93Q463.68 224.52 463.68 253.84V358.1Q463.68 387.42 445.6 405.01Q427.51 422.61 397.54 422.61Q367.57 422.61 349.65 405.01Q331.73 387.42 331.73 358.1ZM417.74 360.05V251.89Q417.74 241.46 412.2 235.11Q406.66 228.76 397.54 228.76Q388.42 228.76 383.04 235.11Q377.67 241.46 377.67 251.89V360.05Q377.67 370.48 383.04 376.83Q388.42 383.19 397.54 383.19Q406.66 383.19 412.2 376.83Q417.74 370.48 417.74 360.05Z","x":394.62,"y":309.23,"row":2},{"d":"M488.11 355.17V195.85Q488.11 194.22 489.25 193.08Q490.39 191.94 492.02 191.94H530.14Q531.77 191.94 532.91 193.08Q534.05 194.22 534.05 195.85V359.73Q534.05 370.15 539.26 376.67Q544.47 383.19 552.95 383.19Q561.42 383.19 566.47 376.67Q571.52 370.15 571.52 359.73V195.85Q571.52 194.22 572.66 193.08Q573.8 191.94 575.43 191.94H613.54Q615.17 191.94 616.31 193.08Q617.45 194.22 617.45 195.85V355.17Q617.45 385.79 599.7 404.2Q581.94 422.61 552.95 422.61Q523.62 422.61 505.87 404.2Q488.11 385.79 488.11 355.17Z","x":549.66,"y":309.23,"row":2},{"d":"M742.23 191.94H780.02Q781.65 191.94 782.79 193.08Q783.93 194.22 783.93 195.85V416.09Q783.93 417.72 782.79 418.86Q781.65 420 780.02 420H737.02Q733.76 420 732.78 416.74L692.39 290.66Q692.06 289.68 691.25 289.84Q690.43 290.01 690.43 290.99L690.76 416.09Q690.76 417.72 689.62 418.86Q688.48 420 686.85 420H649.05Q647.43 420 646.29 418.86Q645.15 417.72 645.15 416.09V195.85Q645.15 194.22 646.29 193.08Q647.43 191.94 649.05 191.94H691.73Q694.99 191.94 695.97 195.2L736.69 321.28Q737.02 322.26 737.83 322.1Q738.65 321.94 738.65 320.96L738.32 195.85Q738.32 194.22 739.46 193.08Q740.6 191.94 742.23 191.94Z","x":711.19,"y":309.23,"row":2},{"d":"M812.6 416.09V195.85Q812.6 194.22 813.74 193.08Q814.88 191.94 816.51 191.94H875.48Q905.13 191.94 923.05 209.21Q940.97 226.48 940.97 255.15V356.8Q940.97 385.47 923.05 402.73Q905.13 420 875.48 420H816.51Q814.88 420 813.74 418.86Q812.6 417.72 812.6 416.09ZM860.17 380.58 874.83 380.25Q883.63 379.93 889.17 372.76Q894.7 365.59 895.03 353.86V258.08Q895.03 245.7 889.49 238.53Q883.95 231.36 874.51 231.36H860.17Q858.54 231.36 858.54 232.99V378.95Q858.54 380.58 860.17 380.58Z","x":872.71,"y":309.23,"row":2},{"d":"M964.1 395.57Q964.1 384.16 971.27 377Q978.43 369.83 989.84 369.83Q1001.24 369.83 1008.41 377Q1015.57 384.16 1015.57 395.57Q1015.57 406.64 1008.24 413.97Q1000.91 421.3 989.84 421.3Q978.76 421.3 971.43 413.97Q964.1 406.64 964.1 395.57Z","x":988.22,"y":309.23,"row":2}];
const portraitGlyphs=[{"d":"M23.82 19.73V24.28Q23.82 24.52 23.66 24.68Q23.49 24.85 23.26 24.85H17.4Q17.16 24.85 17.16 25.08V51.44Q17.16 51.67 17 51.84Q16.83 52 16.6 52H11.11Q10.88 52 10.71 51.84Q10.55 51.67 10.55 51.44V25.08Q10.55 24.85 10.32 24.85H4.69Q4.45 24.85 4.29 24.68Q4.13 24.52 4.13 24.28V19.73Q4.13 19.5 4.29 19.34Q4.45 19.17 4.69 19.17H23.26Q23.49 19.17 23.66 19.34Q23.82 19.5 23.82 19.73Z","x":13.54,"y":36.05,"row":0},{"d":"M39.35 19.17H44.83Q45.07 19.17 45.23 19.34Q45.4 19.5 45.4 19.73V51.44Q45.4 51.67 45.23 51.84Q45.07 52 44.83 52H39.35Q39.11 52 38.95 51.84Q38.78 51.67 38.78 51.44V38.63Q38.78 38.4 38.55 38.4H33.86Q33.62 38.4 33.62 38.63V51.44Q33.62 51.67 33.46 51.84Q33.3 52 33.06 52H27.57Q27.34 52 27.18 51.84Q27.01 51.67 27.01 51.44V19.73Q27.01 19.5 27.18 19.34Q27.34 19.17 27.57 19.17H33.06Q33.3 19.17 33.46 19.34Q33.62 19.5 33.62 19.73V32.49Q33.62 32.73 33.86 32.73H38.55Q38.78 32.73 38.78 32.49V19.73Q38.78 19.5 38.95 19.34Q39.11 19.17 39.35 19.17Z","x":35.75,"y":36.05,"row":0},{"d":"M66.17 24.85H56.37Q56.13 24.85 56.13 25.08V32.49Q56.13 32.73 56.37 32.73H62Q62.23 32.73 62.4 32.89Q62.56 33.05 62.56 33.29V37.84Q62.56 38.07 62.4 38.24Q62.23 38.4 62 38.4H56.37Q56.13 38.4 56.13 38.63V46.09Q56.13 46.33 56.37 46.33H66.17Q66.41 46.33 66.57 46.49Q66.73 46.65 66.73 46.89V51.44Q66.73 51.67 66.57 51.84Q66.41 52 66.17 52H50.09Q49.85 52 49.69 51.84Q49.52 51.67 49.52 51.44V19.73Q49.52 19.5 49.69 19.34Q49.85 19.17 50.09 19.17H66.17Q66.41 19.17 66.57 19.34Q66.73 19.5 66.73 19.73V24.28Q66.73 24.52 66.57 24.68Q66.41 24.85 66.17 24.85Z","x":57.32,"y":36.05,"row":0},{"d":"M91.95 51.21 81.66 2.56 81.58 2.27Q81.58 1.62 82.37 1.62H91.66Q92.52 1.62 92.59 2.41L97.56 34.08Q97.63 34.37 97.78 34.37Q97.92 34.37 97.99 34.08L102.81 2.41Q102.89 1.62 103.75 1.62H112.74Q113.68 1.62 113.46 2.56L103.1 51.21Q102.96 52 102.17 52H92.88Q92.09 52 91.95 51.21Z","x":96.86,"y":27.53,"row":1},{"d":"M138.51 51.21 137.36 44.3Q137.36 43.94 136.93 43.94H127.79Q127.35 43.94 127.35 44.3L126.2 51.21Q126.13 52 125.27 52H116.85Q115.91 52 116.13 51.06L126.71 2.41Q126.85 1.62 127.64 1.62H137.36Q138.15 1.62 138.29 2.41L148.8 51.06L148.87 51.35Q148.87 52 148.08 52H139.44Q138.58 52 138.51 51.21ZM129.08 36.1H135.56Q135.92 36.1 135.85 35.74L132.46 16.09Q132.39 15.87 132.25 15.87Q132.1 15.87 132.03 16.09L128.79 35.74Q128.79 36.1 129.08 36.1Z","x":131.77,"y":27.53,"row":1},{"d":"M174.42 1.62H182.77Q183.13 1.62 183.38 1.88Q183.63 2.13 183.63 2.49V51.14Q183.63 51.5 183.38 51.75Q183.13 52 182.77 52H173.27Q172.55 52 172.33 51.28L163.41 23.43Q163.34 23.21 163.16 23.25Q162.98 23.29 162.98 23.5L163.05 51.14Q163.05 51.5 162.8 51.75Q162.55 52 162.19 52H153.84Q153.48 52 153.23 51.75Q152.97 51.5 152.97 51.14V2.49Q152.97 2.13 153.23 1.88Q153.48 1.62 153.84 1.62H163.27Q163.99 1.62 164.2 2.34L173.2 30.19Q173.27 30.41 173.45 30.37Q173.63 30.34 173.63 30.12L173.56 2.49Q173.56 2.13 173.81 1.88Q174.06 1.62 174.42 1.62Z","x":167.56,"y":27.53,"row":1},{"d":"M189.97 51.14V2.49Q189.97 2.13 190.22 1.88Q190.47 1.62 190.83 1.62H199.25Q199.61 1.62 199.86 1.88Q200.11 2.13 200.11 2.49V51.14Q200.11 51.5 199.86 51.75Q199.61 52 199.25 52H190.83Q190.47 52 190.22 51.75Q189.97 51.5 189.97 51.14Z","x":194.74,"y":27.53,"row":1},{"d":"M205.51 39.41V37.32Q205.51 36.96 205.76 36.71Q206.01 36.46 206.37 36.46H214.65Q215.01 36.46 215.26 36.71Q215.51 36.96 215.51 37.32V38.9Q215.51 41.13 216.66 42.5Q217.82 43.87 219.54 43.87Q221.27 43.87 222.42 42.57Q223.57 41.28 223.57 39.19Q223.57 37.03 222.13 35.48Q220.69 33.94 216.52 30.91Q212.92 28.32 210.69 26.31Q208.46 24.29 206.88 21.34Q205.29 18.39 205.29 14.51Q205.29 8.39 209.11 4.72Q212.92 1.05 219.18 1.05Q225.52 1.05 229.37 4.86Q233.22 8.68 233.22 14.87V16.59Q233.22 16.95 232.97 17.2Q232.71 17.46 232.35 17.46H224.08Q223.72 17.46 223.47 17.2Q223.21 16.95 223.21 16.59V14.65Q223.21 12.42 222.1 11.09Q220.98 9.76 219.18 9.76Q217.46 9.76 216.38 11.01Q215.3 12.27 215.3 14.51Q215.3 16.66 216.66 18.32Q218.03 19.97 222.06 22.93Q226.52 26.24 228.79 28.29Q231.06 30.34 232.32 32.82Q233.58 35.3 233.58 38.76Q233.58 45.09 229.69 48.83Q225.8 52.58 219.47 52.58Q215.3 52.58 212.13 50.92Q208.96 49.27 207.24 46.28Q205.51 43.29 205.51 39.41Z","x":218.69,"y":27.53,"row":1},{"d":"M257.4 1.62H265.82Q266.18 1.62 266.43 1.88Q266.68 2.13 266.68 2.49V51.14Q266.68 51.5 266.43 51.75Q266.18 52 265.82 52H257.4Q257.04 52 256.79 51.75Q256.53 51.5 256.53 51.14V31.49Q256.53 31.13 256.17 31.13H248.98Q248.62 31.13 248.62 31.49V51.14Q248.62 51.5 248.37 51.75Q248.11 52 247.75 52H239.33Q238.97 52 238.72 51.75Q238.47 51.5 238.47 51.14V2.49Q238.47 2.13 238.72 1.88Q238.97 1.62 239.33 1.62H247.75Q248.11 1.62 248.37 1.88Q248.62 2.13 248.62 2.49V22.06Q248.62 22.42 248.98 22.42H256.17Q256.53 22.42 256.53 22.06V2.49Q256.53 2.13 256.79 1.88Q257.04 1.62 257.4 1.62Z","x":251.89,"y":27.53,"row":1},{"d":"M273.01 51.14V2.49Q273.01 2.13 273.27 1.88Q273.52 1.62 273.88 1.62H282.3Q282.66 1.62 282.91 1.88Q283.16 2.13 283.16 2.49V51.14Q283.16 51.5 282.91 51.75Q282.66 52 282.3 52H273.88Q273.52 52 273.27 51.75Q273.01 51.5 273.01 51.14Z","x":277.79,"y":27.53,"row":1},{"d":"M311.01 1.62H319.36Q319.72 1.62 319.97 1.88Q320.22 2.13 320.22 2.49V51.14Q320.22 51.5 319.97 51.75Q319.72 52 319.36 52H309.86Q309.14 52 308.93 51.28L300 23.43Q299.93 23.21 299.75 23.25Q299.57 23.29 299.57 23.5L299.64 51.14Q299.64 51.5 299.39 51.75Q299.14 52 298.78 52H290.43Q290.07 52 289.82 51.75Q289.57 51.5 289.57 51.14V2.49Q289.57 2.13 289.82 1.88Q290.07 1.62 290.43 1.62H299.86Q300.58 1.62 300.79 2.34L309.79 30.19Q309.86 30.41 310.04 30.37Q310.22 30.34 310.22 30.12L310.15 2.49Q310.15 2.13 310.4 1.88Q310.65 1.62 311.01 1.62Z","x":304.16,"y":27.53,"row":1},{"d":"M325.84 38.97V14.65Q325.84 8.46 329.76 4.75Q333.68 1.05 340.16 1.05Q346.64 1.05 350.59 4.79Q354.55 8.53 354.55 14.72V17.46Q354.55 17.82 354.3 18.07Q354.05 18.32 353.69 18.32H345.27Q344.91 18.32 344.66 18.07Q344.41 17.82 344.41 17.46V14.58Q344.41 12.42 343.25 11.09Q342.1 9.76 340.16 9.76Q338.29 9.76 337.14 11.09Q335.99 12.42 335.99 14.58V39.05Q335.99 41.2 337.14 42.54Q338.29 43.87 340.16 43.87Q342.1 43.87 343.25 42.54Q344.41 41.2 344.41 39.05V33.29Q344.41 32.93 344.05 32.93H340.88Q340.52 32.93 340.27 32.68Q340.02 32.43 340.02 32.07V25.66Q340.02 25.3 340.27 25.05Q340.52 24.8 340.88 24.8H353.69Q354.05 24.8 354.3 25.05Q354.55 25.3 354.55 25.66V38.97Q354.55 45.16 350.59 48.87Q346.64 52.58 340.16 52.58Q333.68 52.58 329.76 48.87Q325.84 45.16 325.84 38.97Z","x":339.52,"y":27.53,"row":1},{"d":"M7.07 126.26V122.32Q7.07 121.64 7.55 121.17Q8.02 120.69 8.7 120.69H24.3Q24.98 120.69 25.46 121.17Q25.93 121.64 25.93 122.32V125.31Q25.93 129.51 28.1 132.09Q30.27 134.67 33.53 134.67Q36.79 134.67 38.96 132.23Q41.13 129.78 41.13 125.85Q41.13 121.78 38.41 118.86Q35.7 115.94 27.83 110.24Q21.05 105.36 16.84 101.56Q12.63 97.76 9.65 92.2Q6.66 86.64 6.66 79.31Q6.66 67.78 13.85 60.86Q21.05 53.94 32.85 53.94Q44.79 53.94 52.05 61.13Q59.31 68.32 59.31 79.99V83.24Q59.31 83.92 58.83 84.4Q58.36 84.87 57.68 84.87H42.08Q41.4 84.87 40.92 84.4Q40.45 83.92 40.45 83.24V79.58Q40.45 75.37 38.35 72.86Q36.24 70.35 32.85 70.35Q29.59 70.35 27.56 72.73Q25.52 75.1 25.52 79.31Q25.52 83.38 28.1 86.5Q30.68 89.62 38.28 95.18Q46.69 101.43 50.96 105.29Q55.24 109.16 57.61 113.84Q59.99 118.52 59.99 125.03Q59.99 136.97 52.66 144.03Q45.33 151.09 33.39 151.09Q25.52 151.09 19.55 147.96Q13.58 144.84 10.33 139.21Q7.07 133.58 7.07 126.26Z","x":31.92,"y":103.87,"row":2},{"d":"M67.86 124.22V80.8Q67.86 68.59 75.32 61.26Q82.78 53.94 95.27 53.94Q107.75 53.94 115.28 61.26Q122.81 68.59 122.81 80.8V124.22Q122.81 136.43 115.28 143.76Q107.75 151.09 95.27 151.09Q82.78 151.09 75.32 143.76Q67.86 136.43 67.86 124.22ZM103.68 125.03V79.99Q103.68 75.65 101.37 73Q99.06 70.35 95.27 70.35Q91.47 70.35 89.23 73Q86.99 75.65 86.99 79.99V125.03Q86.99 129.38 89.23 132.02Q91.47 134.67 95.27 134.67Q99.06 134.67 101.37 132.02Q103.68 129.38 103.68 125.03Z","x":94.05,"y":103.87,"row":2},{"d":"M132.99 123V56.65Q132.99 55.97 133.46 55.5Q133.94 55.02 134.61 55.02H150.49Q151.17 55.02 151.64 55.5Q152.12 55.97 152.12 56.65V124.9Q152.12 129.24 154.29 131.95Q156.46 134.67 159.99 134.67Q163.51 134.67 165.62 131.95Q167.72 129.24 167.72 124.9V56.65Q167.72 55.97 168.2 55.5Q168.67 55.02 169.35 55.02H185.22Q185.9 55.02 186.38 55.5Q186.85 55.97 186.85 56.65V123Q186.85 135.75 179.46 143.42Q172.06 151.09 159.99 151.09Q147.78 151.09 140.38 143.42Q132.99 135.75 132.99 123Z","x":158.62,"y":103.87,"row":2},{"d":"M238.82 55.02H254.56Q255.24 55.02 255.71 55.5Q256.19 55.97 256.19 56.65V148.37Q256.19 149.05 255.71 149.53Q255.24 150 254.56 150H236.65Q235.29 150 234.88 148.64L218.06 96.13Q217.92 95.73 217.58 95.79Q217.25 95.86 217.25 96.27L217.38 148.37Q217.38 149.05 216.91 149.53Q216.43 150 215.75 150H200.01Q199.33 150 198.86 149.53Q198.39 149.05 198.39 148.37V56.65Q198.39 55.97 198.86 55.5Q199.33 55.02 200.01 55.02H217.79Q219.14 55.02 219.55 56.38L236.51 108.89Q236.65 109.29 236.99 109.23Q237.33 109.16 237.33 108.75L237.19 56.65Q237.19 55.97 237.67 55.5Q238.14 55.02 238.82 55.02Z","x":225.89,"y":103.87,"row":2},{"d":"M268.13 148.37V56.65Q268.13 55.97 268.6 55.5Q269.08 55.02 269.76 55.02H294.31Q306.66 55.02 314.12 62.21Q321.59 69.4 321.59 81.34V123.68Q321.59 135.62 314.12 142.81Q306.66 150 294.31 150H269.76Q269.08 150 268.6 149.53Q268.13 149.05 268.13 148.37ZM287.94 133.58 294.04 133.45Q297.71 133.31 300.01 130.33Q302.32 127.34 302.45 122.46V82.56Q302.45 77.41 300.15 74.42Q297.84 71.44 293.91 71.44H287.94Q287.26 71.44 287.26 72.12V132.9Q287.26 133.58 287.94 133.58Z","x":293.16,"y":103.87,"row":2},{"d":"M331.22 139.82Q331.22 135.07 334.21 132.09Q337.19 129.1 341.94 129.1Q346.69 129.1 349.67 132.09Q352.66 135.07 352.66 139.82Q352.66 144.44 349.61 147.49Q346.55 150.54 341.94 150.54Q337.33 150.54 334.27 147.49Q331.22 144.44 331.22 139.82Z","x":341.27,"y":103.87,"row":2}];
const clampUnit=x=>Math.max(0,Math.min(1,x));
const smoothUnit=x=>{x=clampUnit(x);return x*x*(3-2*x);};
export function inscribeProgress(phase){return smoothUnit((phase-.46)/.20);}
export function inscribedTarget(progress,layout=inscribedGlyphs){
 const q=clampUnit(progress)*(layout.length-1),i=Math.floor(q),a=layout[i],b=layout[Math.min(i+1,layout.length-1)],t=smoothUnit(q-i);
 return [a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t];
}
export const inscribedGlyphCount=inscribedGlyphs.length;
export function admissionPaths(clip,index=0){
 const n=clip?.L?.length;
 if(!n||clip.R?.length!==n||clip.M?.length!==n)return null;
 const base=[106,106,106];
 index=Number.isFinite(index)?index:0;
 return ['L','R','M'].map((key,ch)=>Array.from({length:240},(_,i)=>{
  const j=((Math.trunc(index)+i*4)%n+n)%n;
  return (i?'L':'M')+(42+i*(636/239)).toFixed(2)+' '+(base[ch]-clip[key][j]*108).toFixed(2);
 }).join(' '));
}
// One authored, softly tapered ribbon starts as a single directional signal
// guide, then divides into three visual lanes. This is opening art, not PCM.
const fadeEdge=t=>Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.12);
function mainCenter(t){const env=fadeEdge(t);return 106+env*(35*Math.sin(2*Math.PI*(1.06*t-.06)) + 5*Math.sin(2*Math.PI*2.1*t+.36));}
function mainWidth(t){return fadeEdge(t)*(5+26*Math.abs(Math.cos(2*Math.PI*(.68*t-.14))))}
function bezier(points){let d=`M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)],p=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],q=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];d+=`C${p[0].toFixed(2)} ${p[1].toFixed(2)} ${q[0].toFixed(2)} ${q[1].toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`;}return d;}
export function admissionRibbonGeometry(branch=null,strands=9){
 const count=64,layers=Math.max(3,Math.min(13,Math.trunc(strands)||9)),join=.56,joinX=42+636*join,joinY=mainCenter(join);
 const center=t=>branch===null?mainCenter(t):branch==='trunk'?mainCenter(t*join):joinY+(106+(branch-1)*56-joinY)*(t*t*(3-2*t))+fadeEdge(t)*8*Math.sin(2*Math.PI*(1.44*t+branch*.16));
 const width=t=>branch===null?mainWidth(t):branch==='trunk'?mainWidth(t*join)*Math.min(1,Math.max(0,(1-t)/.24)):fadeEdge(t)*(5.5+5*Math.sin(2*Math.PI*t+branch*.26)**2);
 const x=t=>branch===null?42+636*t:branch==='trunk'?42+(joinX-42)*t:joinX+(678-joinX)*t;
 const curve=k=>Array.from({length:count+1},(_,i)=>{const t=i/count;return [x(t),center(t)+width(t)*k];});
 const top=curve(-1),bottom=curve(1).reverse(),silhouette=bezier(top)+bezier(bottom).replace(/^M/,'L')+'Z';
 const lines=Array.from({length:layers},(_,i)=>bezier(curve((i-(layers-1)/2)/((layers-1)/2))));
 return {silhouette,lines,start:[x(0),center(0)],end:[x(1),center(1)]};
}
// Backward-compatible helper for any audit tools which read authored paths.
export function admissionRibbonPaths(channel=null,strands=9){return admissionRibbonGeometry(channel,strands).lines;}
// A renderer may be slow on a cold load. Never start cinematic time until a
// genuine rendered frame is confirmed, or the known-compatible view is chosen.
export function createAdmissionGate({limit=16000,schedule=setTimeout,unschedule=clearTimeout,timeoutStatus='compatible'}={}){
 let status='loading',pending=null;
 function cancel(){if(!pending)return;unschedule(pending.timer);pending=null;}
 function report(next){
  if(!['photo','unavailable','webgl','compatible'].includes(next))return;
  status=next;
  if(pending){const {begin}=pending;cancel();begin(status);}
 }
 function wait(begin,onTimeout=()=>{}){
  cancel();
  if(status!=='loading'){begin(status);return ()=>{};}
  const request={begin,timer:null};
  pending=request;
  request.timer=schedule(()=>{if(pending!==request)return;onTimeout();if(pending===request)report(timeoutStatus);},limit);
  return ()=>{if(pending===request)cancel();};
 }
 return {report,wait,status:()=>status};
}
// Accumulate intentional downward gestures, not tiny touchpad jitter.
export function admissionScrollIntent({threshold=64,windowMs=240}={}){
 let amount=0,last=-Infinity;
 return (delta,now)=>{
  if(!Number.isFinite(delta)||!Number.isFinite(now))return false;
  if(now-last>windowMs||delta<0)amount=0;
  last=now;
  amount+=Math.max(0,delta);
  if(amount<threshold)return false;
  amount=0;return true;
 };
}
export function admissionScrollProgress(y,origin,viewport){
 const distance=Math.max(140,Math.min(200,viewport*.22));
 return Math.max(0,Math.min(1,(y-origin)/distance));
}
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,onStart=()=>{},waitForReady,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&(location.hash||window.__skipColdOpening))){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';overlay.dataset.preparing='true';overlay.dataset.introStyle='inscribed';overlay.dataset.sequence='pressure';overlay.dataset.hybrid='true';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / STUDIO STUDY</span><strong>Tuning the<br>listening room.</strong><div class="preparation-spectrum" aria-hidden="true"><div class="preparation-spectrum__rail"><span>STUDIO / 004</span><span>ILLUSTRATIVE SIGNAL</span></div><svg viewBox="0 0 320 115" focusable="false"><path d="M6 57C34 57 43 19 72 19S115 95 144 95 187 19 216 19 259 57 314 57"/><path d="M6 57C38 57 51 34 80 34S122 80 152 80 192 34 224 34 275 57 314 57"/><path d="M6 57C40 57 55 43 90 43S126 71 161 71 197 43 240 43 280 57 314 57"/></svg><div class="preparation-spectrum__bands"><i></i><i></i><i></i><i></i><i></i></div></div><small>'+ 'Preparing the approved studio photograph.' +' Audio is off until you choose it.</small></div><div class="admission__compatibility" role="status">STUDIO IMAGE UNAVAILABLE · AUDIO EXPERIMENT STILL WORKS</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__exposure" aria-hidden="true"><i></i><i></i></div><div class="admission__shutter" aria-hidden="true"></div><div class="admission__register"><span class="admission__identity"><b>V/S</b> THE VANISHING SOUND</span><span>THE LISTENING EXPERIMENT <i></i></span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionRouteGradient" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#efdbc1"/><stop offset=".25" stop-color="#eab78d"/><stop offset=".51" stop-color="#dec1a2"/><stop offset=".76" stop-color="#d6cbbc"/><stop offset="1" stop-color="#c2deeb"/></linearGradient></defs><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>REAL AUDIO IN STUDIO</span></div></div><svg class="admission__scribe-endpoint" aria-hidden="true" viewBox="0 0 1 1"><circle r="3.2" class="admission__scribe-point"/></svg><div class="admission__hybrid-beats" aria-hidden="true"><p>Sound <em>begins.</em></p><p>Follow <em>the signal.</em></p><p>What <em>remains?</em></p></div><div class="admission__inscription" aria-hidden="true"><div class="admission__inscription-label"><span><i></i> A SOUND STUDY / 001</span><span>STEREO → MONO</span></div><svg class="admission__inscribed-title" viewBox="0 0 1220 435" aria-hidden="true"><defs><linearGradient id="inscribe-ink" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#eeb18b"/><stop offset=".30" stop-color="#78d8ed"/><stop offset=".67" stop-color="#ab9dff"/><stop offset="1" stop-color="#9ae5c0"/></linearGradient></defs><g class="admission__glyphs"></g></svg><p class="admission__inscription-caption">Two channels. <strong>What remains?</strong></p><div class="admission__spectrum-line"><i></i><i></i><i></i><i></i></div></div><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__scroll-hint" aria-hidden="true"><span></span>Scroll to enter</div><div class="admission__actions"><button type="button" class="admission__cue" hidden aria-label="Enter studio and play selected recording">Enter with music</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 let activeGlyphs=inscribedGlyphs; const glyphHost=overlay.querySelector('.admission__glyphs');
 inscribedGlyphs.forEach((glyph,i)=>{
  const path=document.createElementNS(svgNS,'path');
  path.setAttribute('d',glyph.d);path.setAttribute('pathLength','1');
  path.setAttribute('class','admission__glyph admission__glyph--row-'+glyph.row);
  path.style.setProperty('--glyph-offset',(i/(inscribedGlyphs.length-1)).toFixed(4));
  glyphHost.append(path);
 });
 const glyphNodes=[...glyphHost.children];
 function fitPressureTitle(portrait,title){
  const next=portrait?portraitGlyphs:inscribedGlyphs;
  if(activeGlyphs===next)return;
  activeGlyphs=next;title.setAttribute('viewBox',portrait?'0 0 360 160':'0 0 1220 435');
  next.forEach((glyph,i)=>{glyphNodes[i].setAttribute('d',glyph.d);glyphNodes[i].setAttribute('class','admission__glyph admission__glyph--row-'+glyph.row)});
 }
 const loadingArt=document.getElementById('boot-ribbons');
 if(loadingArt){const copy=loadingArt.cloneNode(true);copy.removeAttribute('id');overlay.querySelector('.admission__preparation').append(copy);}
 const g=overlay.querySelector('.admission__signal');
 function drawRibbon(branch,kind){
  const ribbon=document.createElementNS(svgNS,'g');ribbon.setAttribute('class','admission__ribbon '+kind);
  const art=admissionRibbonGeometry(branch);const fill=document.createElementNS(svgNS,'path');fill.setAttribute('d',art.silhouette);fill.setAttribute('class','admission__ribbon-skin');ribbon.append(fill);
  if(branch===null){
   // Layer the same single ribbon cross-section: wider satin faces, narrower highlights
   // and nine threads. No glow halo and no separate decorative paths.
   const centerLine=art.lines[Math.floor(art.lines.length/2)],skin=svgNS;
   const face=document.createElementNS(skin,'path');face.setAttribute('d',centerLine);
   face.setAttribute('class','admission__ribbon-face');face.setAttribute('stroke-opacity','.33');ribbon.append(face);
  }
  art.lines.forEach((d,k)=>{const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);const center=k===Math.floor(art.lines.length/2);path.setAttribute('class',center?'admission__ribbon-path admission__ribbon-path--leader':'admission__ribbon-path');path.setAttribute('stroke-opacity',center?'0.96':String(.18+.18*(1-Math.abs(k-(art.lines.length-1)/2)/((art.lines.length-1)/2))));ribbon.append(path);});
  g.append(ribbon);
 }
 drawRibbon(null,'admission__ribbon--single');
 drawRibbon('trunk','admission__ribbon--trunk');
 for(let ch=0;ch<3;ch++)drawRibbon(ch,'admission__ribbon--branch admission__ribbon--branch-'+ch);
 const fallbackSVG=overlay.querySelector('.admission__figure svg'),fallbackSingle=g.querySelector('.admission__ribbon--single'),titleSVG=overlay.querySelector('.admission__inscribed-title'),focusSVG=overlay.querySelector('.admission__scribe-endpoint'),focusPoint=focusSVG.querySelector('.admission__scribe-point');
 const fallbackDefs=fallbackSVG.querySelector('defs');
 const revealMask=document.createElementNS(svgNS,'clipPath');revealMask.id='admission-registered-reveal';
 const revealRect=document.createElementNS(svgNS,'rect');revealRect.setAttribute('x','41');revealRect.setAttribute('y','-100');revealRect.setAttribute('width','0');revealRect.setAttribute('height','500');revealMask.append(revealRect);fallbackDefs.append(revealMask);
 fallbackSingle.setAttribute('clip-path','url(#admission-registered-reveal)');
 // Authoring coordinates remain 42..678; register to the actual source/scope in screen
 // coordinates, never an assumed center of the page. This also powers context-loss fallback.
 let registeredFrame=0,registeredOrigin=0,registeredScrub=null,registeredLastProgress=0,registeredScrubBase=0,registeredDisposed=false;
 const clockTime=now=>window.OpeningClock?.elapsed?.(now)??now;
 const rf=()=>{
  if(registeredFrame||registeredDisposed||window.OpeningClock?.isPaused?.()&&registeredScrub===null)return;
  registeredFrame=requestAnimationFrame(drawRegistered);
 };
 function drawRegistered(now){
  registeredFrame=0;if(registeredDisposed)return;
  const rect=overlay.getBoundingClientRect(),stage=document.querySelector('.approved-hero-plate svg'),
   sceneBox=stage||document.querySelector('.real-model-box'),a=activeOpeningAnchors(stage?.getScreenCTM?.(),rect);
  if(!rect.width||!rect.height)return;
  const prog=registeredScrub===null?Math.min(.78,Math.max(0,(clockTime(now)-registeredOrigin)/4080)):registeredScrubBase+(1-registeredScrubBase)*registeredScrub;
  registeredLastProgress=prog;
  const inscription=inscribeProgress(prog);
  const portrait=rect.width<=760&&rect.height>rect.width;
  fitPressureTitle(portrait,titleSVG);
  overlay.dataset.pressureBeat=prog<.18?'listen':prog<.34?'follow':prog<.46?'question':prog<.66?'assemble':prog<.78?'return':'ready';
  overlay.style.setProperty('--pressure-beat',prog.toFixed(4));
  overlay.style.setProperty('--pressure-join',smoothUnit((prog-.66)/.12).toFixed(4));
  const pulse=(a,b,c,d)=>smoothUnit((prog-a)/(b-a))*(1-smoothUnit((prog-c)/(d-c)));
  [pulse(0,.05,.12,.17),pulse(.18,.22,.28,.33),pulse(.34,.37,.40,.45)].forEach((v,i)=>overlay.style.setProperty('--hybrid-beat-'+i,v.toFixed(4)));
  overlay.style.setProperty('--hybrid-veil',(.55*(1-smoothUnit((prog-.1)/.48))).toFixed(4));
  overlay.style.setProperty('--inscribe',inscription.toFixed(4));
  overlay.dataset.inscribedProgress=inscription.toFixed(4);
  if(rect.width<=760&&rect.height>rect.width){
   const bottom=sceneBox?.getBoundingClientRect?.().bottom;
   if(Number.isFinite(bottom))overlay.style.setProperty('--opening-photo-bottom',Math.min(rect.height*.63,Math.max(135,bottom-rect.top))+'px');
  }
  if(!a){if(registeredScrub===null&&prog<.78)rf();return;}
  const xy=([x,y])=>[(x+1)*rect.width/2,(1-y)*rect.height/2];
  const [sx,sy]=xy(a.source),[mx,my]=xy(a.destination);
  // The writing endpoint follows the real font's ordered glyph centers. No
  // second decorative wave is drawn: the same source changes destination.
  // When the title is formed, it travels continuously down to the actual scope.
  const [tx,ty]=inscribedTarget(inscription,activeGlyphs),matrix=titleSVG.getScreenCTM?.();
  const px=matrix?matrix.a*tx+matrix.c*ty+matrix.e-rect.left:mx,
        py=matrix?matrix.b*tx+matrix.d*ty+matrix.f-rect.top:my,
        join=smoothUnit((prog-.66)/.12);
  const enterTitle=smoothUnit((prog-.28)/.10),
        prologueX=portrait?rect.width*.78:rect.width*.78,
        prologueY=portrait?Math.min(rect.height*.53,sy+100):rect.height*.48,
        txp=prologueX+(px-prologueX)*enterTitle,typ=prologueY+(py-prologueY)*enterTitle,
        dx=txp+(mx-txp)*join,dy=typ+(my-typ)*join,
        span=Math.hypot(dx-sx,dy-sy),angle=Math.atan2(dy-sy,dx-sx)*180/Math.PI;
  focusSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  focusPoint.setAttribute('cx',String(dx));focusPoint.setAttribute('cy',String(dy));
  focusPoint.style.opacity=String(smoothUnit(prog/.15)*(1-smoothUnit((prog-.66)/.1))*(registeredScrub===null?1:Math.max(0,1-registeredScrub*1.8)));
  fallbackSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  // Thin drafting filament while constructing the title; perceptibly fuller
  // silk once it joins the analyzer, with the exact same source/destination.
  const xScale=span/636,yScale=Math.min(xScale,.86)+(xScale-Math.min(xScale,.86))*join;
  g.setAttribute('transform',`translate(${sx} ${sy}) rotate(${angle}) scale(${xScale} ${yScale}) translate(-42 -106)`);
  const reveal=smoothUnit(prog/.20);
  revealRect.setAttribute('width',String(637*(.012+.988*reveal)));
  fallbackSingle.style.opacity=String((.72+.28*join)*cinematicProfile(prog).fade*(registeredScrub===null?1:Math.max(0,Math.min(1,1-(registeredScrub-.32)/.26))));
  overlay.dataset.registeredRibbon='ready';
  if(registeredScrub===null&&prog<.78)rf();
 }
 const observeWebgl=new MutationObserver(()=>{if(overlay.dataset.cinematicWebgl!=='ready')rf()});
 observeWebgl.observe(overlay,{attributes:true,attributeFilter:['data-cinematic-webgl']});
 const clockUnsubscribe=window.OpeningClock?.subscribe?.(()=>{if(window.OpeningClock?.isPaused?.()){cancelAnimationFrame(registeredFrame);registeredFrame=0;}else rf()});
 const registeredResize=()=>rf();window.addEventListener('resize',registeredResize,{passive:true});
  const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 // The document remains natively scrollable during the mounted opening.
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false,shattering=false,scrolling=false,timeout=null,cancelReady=()=>{},disposeFracture=()=>{},cinema=null,gpuFirst=0,gpuSecond=0,gpuIdle=0,gpuTimer=0,entryClockOrigin=0,entryAtScroll=0;
 const scrollOrigin=window.scrollY;
 function begin(mode){
  if(ended||timeout)return;
  overlay.dataset.preparing='false';
  overlay.dataset.admissionRenderer=mode;
  if(mode==='unavailable'){onStart(mode);end();return;}
  cue.hidden=!onCueEnter;
  if(!scrolling)timeout=window.OpeningClock.mount(overlay,holdReady);
  entryClockOrigin=registeredOrigin=clockTime(performance.now());
  onStart(mode);
  if(scrolling){
   const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
   registeredScrub=p;registeredScrubBase=0;
   setEntryScrub(p);
  }
  rf();
  // The true modeled room is the WebGL scene. Its one registered title
  // filament is vector paint, intentionally using the same opening clock.
  // No second context, duplicate wave, context startup hitch or autoplay.
 }
 function holdReady(){
  if(ended||shattering||scrolling)return;
  if(!onCueEnter){end();return;}
  overlay.dataset.readyToEnter='true';
  const button=timeout?.button;
  if(button===document.activeElement)cue.focus({preventScroll:true});
  timeout?.dispose();timeout=null;button?.remove();
 }
 function cancelGPU(){if(gpuFirst)cancelAnimationFrame(gpuFirst);if(gpuSecond)cancelAnimationFrame(gpuSecond);if(gpuIdle)window.cancelIdleCallback?.(gpuIdle);if(gpuTimer)clearTimeout(gpuTimer);gpuFirst=gpuSecond=gpuIdle=gpuTimer=0;}
 function setEntryScrub(p){window.dispatchEvent(new CustomEvent('vanish-admission-scrub',{detail:{entryProgress:entryAtScroll+(1-entryAtScroll)*p,scrollProgress:p}}));}
 // Native scroll position is the scrub clock. No wheel interception, no scrollTo.
 const onNativeScroll=()=>{
  if(ended||shattering)return;
  const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
  if(!scrolling&&p<.035)return;
  if(!scrolling){
   entryAtScroll=overlay.dataset.preparing==='true'?0:Math.max(0,Math.min(1,(clockTime(performance.now())-entryClockOrigin)/3400));
   scrolling=true;cancelGPU();if(cinema&&!cinema.inspect().frames){cinema.dispose();cinema=null;}registeredScrubBase=registeredLastProgress;overlay.dataset.scrollScrubbing='true';
   overlay.dataset.readyToEnter='true';
   const button=timeout?.button;
   if(button===document.activeElement)skip.focus({preventScroll:true});
   timeout?.dispose();timeout=null;button?.remove();
  }
  overlay.dataset.scrollProgress=p.toFixed(3);
  overlay.style.setProperty('--admission-scroll',p.toFixed(4));
  cinema?.setScrollProgress(p);registeredScrub=p;setEntryScrub(p);rf();
  if(p>=1)end();
 };
 const key=e=>{if(e.key==='PageDown'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();window.scrollBy({top:Math.max(180,window.innerHeight*.85),behavior:'instant'});return;}if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout?.button,cue,skip].filter(b=>b&&!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  cancelReady();cancelGPU();registeredDisposed=true;cancelAnimationFrame(registeredFrame);observeWebgl.disconnect();clockUnsubscribe?.();window.removeEventListener('resize',registeredResize);timeout?.dispose();disposeFracture();cinema?.dispose();window.removeEventListener('scroll',onNativeScroll);media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
  for(const [n,was] of previousInert)n.inert=was;
  [htmlStyle.overflow,bodyStyle.overflow]=oldOverflow;
  const returnFocus=overlay.contains(document.activeElement);
  overlay.remove();
  if(returnFocus){
   if(prevFocus&&prevFocus!==document.body&&prevFocus.isConnected)prevFocus.focus({preventScroll:true});
   else {
    const heading=root?.querySelector('h1');if(heading){if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;heading.focus({preventScroll:true});}
   }
  }
  onDone();
 }
 cue.addEventListener('click',e=>{
  if(ended||shattering)return;shattering=true;cancelGPU();cancelAnimationFrame(registeredFrame);registeredFrame=0;registeredDisposed=true;
  const origin=fractureOrigin(e,cue.getBoundingClientRect(),window.innerWidth,window.innerHeight);
  delete overlay.dataset.readyToEnter;delete overlay.dataset.scrollScrubbing;overlay.style.removeProperty('--admission-scroll');cinema?.setActive(false);cue.disabled=true;skip.focus({preventScroll:true});
  // Replace, rather than overlap, the admission clock. The click directly
  // activates the selected recording before any deferred transition work.
  timeout?.dispose();timeout=null;
  try{onCueEnter?.(e);}catch(err){console.warn('Selected recording could not start',err);}
  if(media.matches){end();return;}
  disposeFracture=mountAdmissionFracture({overlay,origin,onDone:end});
 });
 window.addEventListener('scroll',onNativeScroll,{passive:true});
 skip.addEventListener('click',end);document.addEventListener('keydown',key);media.addEventListener('change',reduced);
 if(waitForReady)cancelReady=waitForReady(begin)||(()=>{});else begin('photo');
 return end;
}
