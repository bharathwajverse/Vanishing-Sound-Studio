import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
import {mountCinematicWebGL,activeOpeningAnchors,cinematicProfile} from './cinematic-webgl.mjs';
const svgNS='http://www.w3.org/2000/svg';
// Original OFL Barlow Condensed Medium vector outlines generated from the retained
// project font, normalized to a shared title viewBox. The same scroll clock
// drives both actual drawing and one physical source-to-destination ribbon.
const inscribedGlyphs=[{"d":"M78.48 66.48V76.48Q78.48 78.06 76.72 78.06H53.68Q52.97 78.06 52.97 78.7V174.41Q52.97 176 51.21 176H37.84Q36.09 176 36.09 174.41V78.7Q36.09 78.06 35.38 78.06H13.57Q11.81 78.06 11.81 76.48V66.48Q11.81 64.89 13.57 64.89H76.72Q78.48 64.89 78.48 66.48Z","x":43.66,"y":122.03,"row":0},{"d":"M136.25 64.89H149.72Q151.49 64.89 151.49 66.48V174.41Q151.49 176 149.72 176H136.25Q134.47 176 134.47 174.41V127.59Q134.47 126.95 133.76 126.95H107Q106.29 126.95 106.29 127.59V174.41Q106.29 176 104.51 176H91.04Q89.27 176 89.27 174.41V66.48Q89.27 64.89 91.04 64.89H104.51Q106.29 64.89 106.29 66.48V113.14Q106.29 113.78 107 113.78H133.76Q134.47 113.78 134.47 113.14V66.48Q134.47 64.89 136.25 64.89Z","x":118.86,"y":122.03,"row":0},{"d":"M221.97 78.06H182.85Q182.15 78.06 182.15 78.7V113.14Q182.15 113.78 182.85 113.78H206.84Q208.58 113.78 208.58 115.37V125.37Q208.58 126.95 206.84 126.95H182.85Q182.15 126.95 182.15 127.59V162.19Q182.15 162.83 182.85 162.83H221.97Q223.71 162.83 223.71 164.41V174.41Q223.71 176 221.97 176H167.2Q165.46 176 165.46 174.41V66.48Q165.46 64.89 167.2 64.89H221.97Q223.71 64.89 223.71 66.48V76.48Q223.71 78.06 221.97 78.06Z","x":191.85,"y":122.03,"row":0},{"d":"M305.31 173.78 265.43 5.94V5.45Q265.43 3.23 267.92 3.23H290.91Q293.68 3.23 293.96 5.45L320.27 133.55Q320.54 134.04 320.82 134.04Q321.1 134.04 321.37 133.55L347.13 5.45Q347.68 3.23 350.18 3.23H372.33Q375.38 3.23 374.82 5.94L334.94 173.78Q334.67 176 331.9 176H308.36Q305.86 176 305.31 173.78Z","x":317.81,"y":92.08,"row":1},{"d":"M469.34 173.78 463.31 145.4Q463.31 144.9 462.9 144.65Q462.49 144.41 461.94 144.41H417.27Q416.73 144.41 416.31 144.65Q415.9 144.9 415.9 145.4L410.15 173.78Q409.87 176 407.13 176H386.31Q384.94 176 384.25 175.26Q383.57 174.52 383.84 173.29L424.67 5.45Q425.22 3.23 427.69 3.23H452.08Q454.82 3.23 455.09 5.45L496.2 173.29V173.78Q496.2 176 493.73 176H472.36Q469.89 176 469.34 173.78ZM421.38 125.65H457.83Q458.66 125.65 458.66 124.66L440.02 37.04Q439.75 36.55 439.47 36.55Q439.2 36.55 438.92 37.04L420.56 124.66Q420.56 125.65 421.38 125.65Z","x":437.55,"y":92.08,"row":1},{"d":"M591.71 3.23H612.63Q615.42 3.23 615.42 5.7V173.53Q615.42 176 612.63 176H588.64Q586.41 176 585.58 174.03L538.16 61.23Q537.88 60.74 537.32 60.86Q536.77 60.98 536.77 61.48L537.05 173.53Q537.05 176 534.26 176H513.06Q510.27 176 510.27 173.53V5.7Q510.27 3.23 513.06 3.23H536.77Q539 3.23 539.83 5.2L587.53 118Q587.81 118.74 588.37 118.62Q588.92 118.49 588.92 117.75V5.7Q588.92 3.23 591.71 3.23Z","x":560.31,"y":92.08,"row":1},{"d":"M637.14 173.53V5.7Q637.14 3.23 640.76 3.23H668.32Q671.94 3.23 671.94 5.7V173.53Q671.94 176 668.32 176H640.76Q637.14 176 637.14 173.53Z","x":653.53,"y":92.08,"row":1},{"d":"M690.26 133.79V127.37Q690.26 124.9 692.99 124.9H713.21Q715.94 124.9 715.94 127.37V132.56Q715.94 143.91 722.23 150.7Q728.51 157.48 738.35 157.48Q748.18 157.48 754.6 150.94Q761.03 144.4 761.03 133.79Q761.03 126.63 757.61 121.2Q754.19 115.77 748.59 111.45Q742.99 107.13 730.42 98.74Q716.49 89.36 708.56 82.7Q700.64 76.04 695.17 66.66Q689.71 57.28 689.71 44.69Q689.71 24.7 702.83 12.97Q715.94 1.25 736.98 1.25Q758.84 1.25 772.09 13.84Q785.34 26.43 785.34 46.91V53.08Q785.34 55.55 782.61 55.55H762.39Q759.66 55.55 759.66 53.08V46.42Q759.66 35.31 753.37 28.52Q747.09 21.74 736.98 21.74Q727.42 21.74 721.41 27.78Q715.39 33.83 715.39 44.69Q715.39 54.56 721.41 61.35Q727.42 68.14 744.63 79.49Q761.03 90.6 769.36 97.51Q777.69 104.42 782.2 112.69Q786.71 120.96 786.71 132.31Q786.71 153.04 773.32 165.51Q759.93 177.97 738.35 177.97Q716.76 177.97 703.51 165.75Q690.26 153.54 690.26 133.79Z","x":735.65,"y":92.08,"row":1},{"d":"M876.53 3.23H897.48Q900.24 3.23 900.24 5.7V173.53Q900.24 176 897.48 176H876.53Q873.78 176 873.78 173.53V100.72Q873.78 99.73 872.68 99.73H831.05Q829.95 99.73 829.95 100.72V173.53Q829.95 176 827.2 176H806.25Q803.49 176 803.49 173.53V5.7Q803.49 3.23 806.25 3.23H827.2Q829.95 3.23 829.95 5.7V78.26Q829.95 79.25 831.05 79.25H872.68Q873.78 79.25 873.78 78.26V5.7Q873.78 3.23 876.53 3.23Z","x":849.5,"y":92.08,"row":1},{"d":"M921.96 173.53V5.7Q921.96 3.23 925.59 3.23H953.14Q956.77 3.23 956.77 5.7V173.53Q956.77 176 953.14 176H925.59Q921.96 176 921.96 173.53Z","x":938.35,"y":92.08,"row":1},{"d":"M1060.17 3.23H1081.09Q1083.88 3.23 1083.88 5.7V173.53Q1083.88 176 1081.09 176H1057.1Q1054.87 176 1054.04 174.03L1006.62 61.23Q1006.34 60.74 1005.78 60.86Q1005.23 60.98 1005.23 61.48L1005.51 173.53Q1005.51 176 1002.72 176H981.52Q978.73 176 978.73 173.53V5.7Q978.73 3.23 981.52 3.23H1005.23Q1007.46 3.23 1008.29 5.2L1055.99 118Q1056.27 118.74 1056.83 118.62Q1057.38 118.49 1057.38 117.75V5.7Q1057.38 3.23 1060.17 3.23Z","x":1028.77,"y":92.08,"row":1},{"d":"M1103.13 134.78V44.44Q1103.13 24.94 1116.63 13.1Q1130.14 1.25 1152.23 1.25Q1174.33 1.25 1187.97 13.1Q1201.61 24.94 1201.61 44.69V55.06Q1201.61 57.52 1198.88 57.52H1178.15Q1175.42 57.52 1175.42 55.06V44.2Q1175.42 34.08 1169.01 27.91Q1162.6 21.74 1152.23 21.74Q1141.87 21.74 1135.46 27.91Q1129.05 34.08 1129.05 44.2V135.02Q1129.05 145.14 1135.46 151.31Q1141.87 157.48 1152.23 157.48Q1162.6 157.48 1169.01 151.31Q1175.42 145.14 1175.42 135.02V107.87Q1175.42 106.89 1174.33 106.89H1153.6Q1150.87 106.89 1150.87 104.42V89.12Q1150.87 86.65 1153.6 86.65H1198.88Q1201.61 86.65 1201.61 89.12V134.78Q1201.61 154.28 1187.97 166.12Q1174.33 177.97 1152.23 177.97Q1130.14 177.97 1116.63 166.12Q1103.13 154.28 1103.13 134.78Z","x":1150.06,"y":92.08,"row":1},{"d":"M185.52 364.29V355.82Q185.52 352.56 189.13 352.56H215.82Q219.42 352.56 219.42 355.82V362.66Q219.42 377.65 227.72 386.61Q236.01 395.57 249 395.57Q261.98 395.57 270.45 386.94Q278.93 378.3 278.93 364.29Q278.93 354.84 274.42 347.68Q269.91 340.51 262.52 334.81Q255.13 329.11 238.54 318.03Q220.14 305.65 209.68 296.85Q199.23 288.06 192.01 275.68Q184.8 263.3 184.8 246.68Q184.8 220.29 202.11 204.82Q219.42 189.34 247.19 189.34Q276.04 189.34 293.54 205.96Q311.03 222.57 311.03 249.61V257.76Q311.03 261.02 307.42 261.02H280.73Q277.13 261.02 277.13 257.76V248.96Q277.13 234.3 268.83 225.34Q260.54 216.38 247.19 216.38Q234.57 216.38 226.64 224.36Q218.7 232.35 218.7 246.68Q218.7 259.71 226.64 268.67Q234.57 277.63 257.29 292.62Q278.93 307.28 289.93 316.4Q300.93 325.52 306.88 336.44Q312.83 347.35 312.83 362.34Q312.83 389.7 295.16 406.16Q277.49 422.61 249 422.61Q220.5 422.61 203.01 406.48Q185.52 390.36 185.52 364.29Z","x":245.43,"y":309.23,"row":2},{"d":"M331.73 362.99V249.29Q331.73 222.25 349.76 205.79Q367.78 189.34 397.34 189.34Q427.27 189.34 445.47 205.79Q463.68 222.25 463.68 249.29V362.99Q463.68 390.03 445.47 406.32Q427.27 422.61 397.34 422.61Q367.78 422.61 349.76 406.32Q331.73 390.03 331.73 362.99ZM429.07 364.29V247.66Q429.07 233.65 420.42 225.01Q411.77 216.38 397.34 216.38Q383.28 216.38 374.81 225.01Q366.34 233.65 366.34 247.66V364.29Q366.34 378.3 374.81 386.94Q383.28 395.57 397.34 395.57Q411.77 395.57 420.42 386.94Q429.07 378.3 429.07 364.29Z","x":394.62,"y":309.23,"row":2},{"d":"M488.11 358.1V195.2Q488.11 191.94 491.67 191.94H518.75Q522.32 191.94 522.32 195.2V361.36Q522.32 376.67 530.69 386.12Q539.06 395.57 552.6 395.57Q566.5 395.57 574.87 386.12Q583.24 376.67 583.24 361.36V195.2Q583.24 191.94 586.81 191.94H613.89Q617.45 191.94 617.45 195.2V358.1Q617.45 387.1 599.63 404.85Q581.82 422.61 552.6 422.61Q523.38 422.61 505.75 404.85Q488.11 387.1 488.11 358.1Z","x":549.66,"y":309.23,"row":2},{"d":"M752.64 191.94H780.25Q783.93 191.94 783.93 195.2V416.74Q783.93 420 780.25 420H748.59Q745.65 420 744.54 417.39L681.96 268.5Q681.59 267.85 680.86 268.01Q680.12 268.18 680.12 268.83L680.49 416.74Q680.49 420 676.81 420H648.83Q645.15 420 645.15 416.74V195.2Q645.15 191.94 648.83 191.94H680.12Q683.07 191.94 684.17 194.55L747.12 343.44Q747.49 344.41 748.22 344.25Q748.96 344.09 748.96 343.11V195.2Q748.96 191.94 752.64 191.94Z","x":711.19,"y":309.23,"row":2},{"d":"M812.6 416.74V195.2Q812.6 191.94 816.22 191.94H875.52Q905.53 191.94 923.25 208.56Q940.97 225.17 940.97 253.52V358.42Q940.97 386.77 923.25 403.38Q905.53 420 875.52 420H816.22Q812.6 420 812.6 416.74ZM848.76 392.96 875.16 392.63Q888.9 392.63 897.22 383.02Q905.53 373.41 905.89 356.79V255.15Q905.89 238.53 897.58 228.76Q889.26 218.98 875.16 218.98H848.76Q847.31 218.98 847.31 220.28V391.66Q847.31 392.96 848.76 392.96Z","x":872.71,"y":309.23,"row":2},{"d":"M964.1 395.56Q964.1 384.31 971.34 377.07Q978.58 369.83 989.84 369.83Q1001.09 369.83 1008.33 377.07Q1015.57 384.31 1015.57 395.56Q1015.57 406.82 1008.33 414.06Q1001.09 421.3 989.84 421.3Q978.58 421.3 971.34 414.06Q964.1 406.82 964.1 395.56Z","x":988.22,"y":309.23,"row":2}];
const portraitGlyphs=[{"d":"M23.82 19.64V22.59Q23.82 23.06 23.3 23.06H16.49Q16.29 23.06 16.29 23.25V51.53Q16.29 52 15.77 52H11.82Q11.3 52 11.3 51.53V23.25Q11.3 23.06 11.09 23.06H4.65Q4.13 23.06 4.13 22.59V19.64Q4.13 19.17 4.65 19.17H23.3Q23.82 19.17 23.82 19.64Z","x":13.54,"y":36.05,"row":0},{"d":"M40.89 19.17H44.88Q45.4 19.17 45.4 19.64V51.53Q45.4 52 44.88 52H40.89Q40.37 52 40.37 51.53V37.7Q40.37 37.51 40.16 37.51H32.25Q32.04 37.51 32.04 37.7V51.53Q32.04 52 31.52 52H27.53Q27.01 52 27.01 51.53V19.64Q27.01 19.17 27.53 19.17H31.52Q32.04 19.17 32.04 19.64V33.43Q32.04 33.62 32.25 33.62H40.16Q40.37 33.62 40.37 33.43V19.64Q40.37 19.17 40.89 19.17Z","x":35.75,"y":36.05,"row":0},{"d":"M66.22 23.06H54.66Q54.45 23.06 54.45 23.25V33.43Q54.45 33.62 54.66 33.62H61.75Q62.26 33.62 62.26 34.08V37.04Q62.26 37.51 61.75 37.51H54.66Q54.45 37.51 54.45 37.7V47.92Q54.45 48.11 54.66 48.11H66.22Q66.73 48.11 66.73 48.58V51.53Q66.73 52 66.22 52H50.03Q49.52 52 49.52 51.53V19.64Q49.52 19.17 50.03 19.17H66.22Q66.73 19.17 66.73 19.64V22.59Q66.73 23.06 66.22 23.06Z","x":57.32,"y":36.05,"row":0},{"d":"M93.21 51.35 81.58 2.41V2.27Q81.58 1.62 82.31 1.62H89.01Q89.82 1.62 89.9 2.27L97.57 39.62Q97.65 39.76 97.73 39.76Q97.81 39.76 97.89 39.62L105.4 2.27Q105.56 1.62 106.29 1.62H112.75Q113.64 1.62 113.48 2.41L101.85 51.35Q101.77 52 100.96 52H94.1Q93.37 52 93.21 51.35Z","x":96.86,"y":27.53,"row":1},{"d":"M141.04 51.35 139.28 43.08Q139.28 42.93 139.16 42.86Q139.04 42.79 138.88 42.79H125.86Q125.7 42.79 125.58 42.86Q125.46 42.93 125.46 43.08L123.78 51.35Q123.7 52 122.9 52H116.83Q116.43 52 116.23 51.78Q116.03 51.57 116.11 51.21L128.02 2.27Q128.18 1.62 128.9 1.62H136.01Q136.81 1.62 136.89 2.27L148.87 51.21V51.35Q148.87 52 148.15 52H141.92Q141.2 52 141.04 51.35ZM127.06 37.32H137.68Q137.92 37.32 137.92 37.03L132.49 11.48Q132.41 11.34 132.33 11.34Q132.25 11.34 132.17 11.48L126.82 37.03Q126.82 37.32 127.06 37.32Z","x":131.77,"y":27.53,"row":1},{"d":"M176.72 1.62H182.82Q183.63 1.62 183.63 2.34V51.28Q183.63 52 182.82 52H175.82Q175.17 52 174.93 51.42L161.1 18.53Q161.02 18.39 160.86 18.43Q160.7 18.46 160.7 18.61L160.78 51.28Q160.78 52 159.96 52H153.78Q152.97 52 152.97 51.28V2.34Q152.97 1.62 153.78 1.62H160.7Q161.35 1.62 161.59 2.2L175.5 35.09Q175.58 35.3 175.74 35.27Q175.9 35.23 175.9 35.01V2.34Q175.9 1.62 176.72 1.62Z","x":167.56,"y":27.53,"row":1},{"d":"M189.97 51.28V2.34Q189.97 1.62 191.03 1.62H199.05Q200.11 1.62 200.11 2.34V51.28Q200.11 52 199.05 52H191.03Q189.97 52 189.97 51.28Z","x":194.74,"y":27.53,"row":1},{"d":"M205.45 39.7V37.83Q205.45 37.11 206.25 37.11H212.14Q212.94 37.11 212.94 37.83V39.34Q212.94 42.65 214.77 44.63Q216.61 46.61 219.47 46.61Q222.34 46.61 224.22 44.7Q226.09 42.79 226.09 39.7Q226.09 37.61 225.09 36.03Q224.1 34.44 222.46 33.18Q220.83 31.92 217.16 29.48Q213.1 26.74 210.79 24.8Q208.48 22.86 206.88 20.12Q205.29 17.39 205.29 13.72Q205.29 7.89 209.12 4.47Q212.94 1.05 219.08 1.05Q225.45 1.05 229.32 4.72Q233.18 8.39 233.18 14.36V16.16Q233.18 16.88 232.38 16.88H226.49Q225.69 16.88 225.69 16.16V14.22Q225.69 10.98 223.86 9Q222.02 7.02 219.08 7.02Q216.29 7.02 214.53 8.79Q212.78 10.55 212.78 13.72Q212.78 16.6 214.53 18.57Q216.29 20.55 221.31 23.86Q226.09 27.1 228.52 29.12Q230.95 31.13 232.27 33.54Q233.58 35.96 233.58 39.27Q233.58 45.31 229.68 48.95Q225.77 52.58 219.47 52.58Q213.18 52.58 209.31 49.02Q205.45 45.46 205.45 39.7Z","x":218.69,"y":27.53,"row":1},{"d":"M259.77 1.62H265.88Q266.68 1.62 266.68 2.34V51.28Q266.68 52 265.88 52H259.77Q258.96 52 258.96 51.28V30.05Q258.96 29.76 258.64 29.76H246.51Q246.19 29.76 246.19 30.05V51.28Q246.19 52 245.38 52H239.27Q238.47 52 238.47 51.28V2.34Q238.47 1.62 239.27 1.62H245.38Q246.19 1.62 246.19 2.34V23.5Q246.19 23.79 246.51 23.79H258.64Q258.96 23.79 258.96 23.5V2.34Q258.96 1.62 259.77 1.62Z","x":251.89,"y":27.53,"row":1},{"d":"M273.01 51.28V2.34Q273.01 1.62 274.07 1.62H282.1Q283.16 1.62 283.16 2.34V51.28Q283.16 52 282.1 52H274.07Q273.01 52 273.01 51.28Z","x":277.79,"y":27.53,"row":1},{"d":"M313.31 1.62H319.41Q320.22 1.62 320.22 2.34V51.28Q320.22 52 319.41 52H312.42Q311.76 52 311.52 51.42L297.7 18.53Q297.62 18.39 297.46 18.43Q297.29 18.46 297.29 18.61L297.37 51.28Q297.37 52 296.56 52H290.38Q289.57 52 289.57 51.28V2.34Q289.57 1.62 290.38 1.62H297.29Q297.94 1.62 298.19 2.2L312.09 35.09Q312.17 35.3 312.33 35.27Q312.5 35.23 312.5 35.01V2.34Q312.5 1.62 313.31 1.62Z","x":304.16,"y":27.53,"row":1},{"d":"M325.84 39.99V13.64Q325.84 7.96 329.78 4.5Q333.71 1.05 340.16 1.05Q346.6 1.05 350.57 4.5Q354.55 7.96 354.55 13.72V16.74Q354.55 17.46 353.75 17.46H347.71Q346.92 17.46 346.92 16.74V13.57Q346.92 10.62 345.05 8.82Q343.18 7.02 340.16 7.02Q337.13 7.02 335.26 8.82Q333.4 10.62 333.4 13.57V40.06Q333.4 43.01 335.26 44.81Q337.13 46.61 340.16 46.61Q343.18 46.61 345.05 44.81Q346.92 43.01 346.92 40.06V32.14Q346.92 31.85 346.6 31.85H340.55Q339.76 31.85 339.76 31.13V26.67Q339.76 25.95 340.55 25.95H353.75Q354.55 25.95 354.55 26.67V39.99Q354.55 45.67 350.57 49.13Q346.6 52.58 340.16 52.58Q333.71 52.58 329.78 49.13Q325.84 45.67 325.84 39.99Z","x":339.52,"y":27.53,"row":1},{"d":"M6.96 126.8V123.27Q6.96 121.92 8.46 121.92H19.58Q21.08 121.92 21.08 123.27V126.12Q21.08 132.37 24.54 136.1Q27.99 139.83 33.4 139.83Q38.81 139.83 42.34 136.23Q45.87 132.64 45.87 126.8Q45.87 122.87 43.99 119.88Q42.11 116.9 39.03 114.52Q35.95 112.15 29.04 107.54Q21.38 102.38 17.03 98.72Q12.67 95.05 9.66 89.9Q6.66 84.74 6.66 77.82Q6.66 66.83 13.87 60.39Q21.08 53.94 32.65 53.94Q44.67 53.94 51.95 60.86Q59.24 67.78 59.24 79.04V82.43Q59.24 83.79 57.74 83.79H46.62Q45.12 83.79 45.12 82.43V78.77Q45.12 72.66 41.66 68.93Q38.21 65.2 32.65 65.2Q27.39 65.2 24.09 68.53Q20.78 71.85 20.78 77.82Q20.78 83.25 24.09 86.98Q27.39 90.71 36.86 96.95Q45.87 103.06 50.45 106.86Q55.03 110.66 57.51 115.2Q59.99 119.75 59.99 125.99Q59.99 137.39 52.63 144.24Q45.27 151.09 33.4 151.09Q21.53 151.09 14.25 144.37Q6.96 137.66 6.96 126.8Z","x":31.92,"y":103.87,"row":2},{"d":"M67.86 126.26V78.91Q67.86 67.64 75.37 60.79Q82.87 53.94 95.18 53.94Q107.65 53.94 115.23 60.79Q122.81 67.64 122.81 78.91V126.26Q122.81 137.52 115.23 144.31Q107.65 151.09 95.18 151.09Q82.87 151.09 75.37 144.31Q67.86 137.52 67.86 126.26ZM108.4 126.8V78.23Q108.4 72.39 104.79 68.8Q101.19 65.2 95.18 65.2Q89.33 65.2 85.8 68.8Q82.27 72.39 82.27 78.23V126.8Q82.27 132.64 85.8 136.23Q89.33 139.83 95.18 139.83Q101.19 139.83 104.79 136.23Q108.4 132.64 108.4 126.8Z","x":94.05,"y":103.87,"row":2},{"d":"M132.99 124.22V56.38Q132.99 55.02 134.47 55.02H145.75Q147.23 55.02 147.23 56.38V125.58Q147.23 131.96 150.72 135.89Q154.21 139.83 159.85 139.83Q165.63 139.83 169.12 135.89Q172.61 131.96 172.61 125.58V56.38Q172.61 55.02 174.09 55.02H185.37Q186.85 55.02 186.85 56.38V124.22Q186.85 136.3 179.43 143.69Q172.01 151.09 159.85 151.09Q147.68 151.09 140.33 143.69Q132.99 136.3 132.99 124.22Z","x":158.62,"y":103.87,"row":2},{"d":"M243.16 55.02H254.66Q256.19 55.02 256.19 56.38V148.64Q256.19 150 254.66 150H241.47Q240.25 150 239.79 148.91L213.72 86.91Q213.57 86.63 213.26 86.7Q212.95 86.77 212.95 87.04L213.11 148.64Q213.11 150 211.58 150H199.92Q198.39 150 198.39 148.64V56.38Q198.39 55.02 199.92 55.02H212.95Q214.18 55.02 214.64 56.11L240.86 118.11Q241.01 118.52 241.32 118.45Q241.63 118.39 241.63 117.98V56.38Q241.63 55.02 243.16 55.02Z","x":225.89,"y":103.87,"row":2},{"d":"M268.13 148.64V56.38Q268.13 55.02 269.64 55.02H294.33Q306.83 55.02 314.21 61.94Q321.59 68.86 321.59 80.66V124.36Q321.59 136.16 314.21 143.08Q306.83 150 294.33 150H269.64Q268.13 150 268.13 148.64ZM283.19 138.74 294.18 138.6Q299.9 138.6 303.37 134.6Q306.83 130.6 306.98 123.68V81.34Q306.98 74.42 303.52 70.35Q300.06 66.28 294.18 66.28H283.19Q282.59 66.28 282.59 66.82V138.2Q282.59 138.74 283.19 138.74Z","x":293.16,"y":103.87,"row":2},{"d":"M331.22 139.82Q331.22 135.13 334.24 132.12Q337.25 129.1 341.94 129.1Q346.63 129.1 349.64 132.12Q352.66 135.13 352.66 139.82Q352.66 144.51 349.64 147.53Q346.63 150.54 341.94 150.54Q337.25 150.54 334.24 147.53Q331.22 144.51 331.22 139.82Z","x":341.27,"y":103.87,"row":2}];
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
