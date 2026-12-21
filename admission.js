import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
import {mountCinematicWebGL,activeOpeningAnchors,cinematicProfile} from './cinematic-webgl.mjs';
const svgNS='http://www.w3.org/2000/svg';
// Original OFL Barlow Condensed Bold vector outlines generated from the retained
// project font, normalized to a shared title viewBox. The same scroll clock
// drives both actual drawing and one physical source-to-destination ribbon.
const inscribedGlyphs=[{"d":"M61.46 65.61V77.51Q61.46 78.12 61.03 78.55Q60.6 78.98 59.99 78.98H44.66Q44.04 78.98 44.04 79.6V148.53Q44.04 149.14 43.61 149.57Q43.18 150 42.57 150H28.22Q27.61 150 27.18 149.57Q26.75 149.14 26.75 148.53V79.6Q26.75 78.98 26.13 78.98H11.42Q10.8 78.98 10.37 78.55Q9.94 78.12 9.94 77.51V65.61Q9.94 65 10.37 64.57Q10.8 64.14 11.42 64.14H59.99Q60.6 64.14 61.03 64.57Q61.46 65 61.46 65.61Z","x":34.55,"y":108.3,"row":0},{"d":"M102.06 64.14H116.41Q117.02 64.14 117.45 64.57Q117.88 65 117.88 65.61V148.53Q117.88 149.14 117.45 149.57Q117.02 150 116.41 150H102.06Q101.44 150 101.02 149.57Q100.59 149.14 100.59 148.53V115.04Q100.59 114.43 99.97 114.43H87.71Q87.09 114.43 87.09 115.04V148.53Q87.09 149.14 86.66 149.57Q86.24 150 85.62 150H71.27Q70.66 150 70.23 149.57Q69.8 149.14 69.8 148.53V65.61Q69.8 65 70.23 64.57Q70.66 64.14 71.27 64.14H85.62Q86.24 64.14 86.66 64.57Q87.09 65 87.09 65.61V98.98Q87.09 99.59 87.71 99.59H99.97Q100.59 99.59 100.59 98.98V65.61Q100.59 65 101.02 64.57Q101.44 64.14 102.06 64.14Z","x":92.66,"y":108.3,"row":0},{"d":"M172.22 78.98H146.58Q145.97 78.98 145.97 79.6V98.98Q145.97 99.59 146.58 99.59H161.3Q161.91 99.59 162.34 100.02Q162.77 100.45 162.77 101.06V112.96Q162.77 113.57 162.34 114Q161.91 114.43 161.3 114.43H146.58Q145.97 114.43 145.97 115.04V134.55Q145.97 135.16 146.58 135.16H172.22Q172.83 135.16 173.26 135.59Q173.69 136.02 173.69 136.63V148.53Q173.69 149.14 173.26 149.57Q172.83 150 172.22 150H130.15Q129.53 150 129.1 149.57Q128.67 149.14 128.67 148.53V65.61Q128.67 65 129.1 64.57Q129.53 64.14 130.15 64.14H172.22Q172.83 64.14 173.26 64.57Q173.69 65 173.69 65.61V77.51Q173.69 78.12 173.26 78.55Q172.83 78.98 172.22 78.98Z","x":149.06,"y":108.3,"row":0},{"d":"M231.76 148.03 206.12 26.84 205.94 26.13Q205.94 24.51 207.92 24.51H231.04Q233.19 24.51 233.37 26.48L245.74 105.36Q245.92 106.08 246.28 106.08Q246.64 106.08 246.82 105.36L258.83 26.48Q259.01 24.51 261.16 24.51H283.57Q285.9 24.51 285.36 26.84L259.54 148.03Q259.19 150 257.21 150H234.09Q232.12 150 231.76 148.03Z","x":243.99,"y":89.05,"row":1},{"d":"M347.74 148.03 344.88 130.82Q344.88 129.92 343.8 129.92H321.03Q319.96 129.92 319.96 130.82L317.09 148.03Q316.91 150 314.76 150H293.78Q291.45 150 291.99 147.67L318.34 26.48Q318.7 24.51 320.67 24.51H344.88Q346.85 24.51 347.21 26.48L373.38 147.67L373.56 148.39Q373.56 150 371.59 150H350.07Q347.92 150 347.74 148.03ZM324.26 110.38H340.39Q341.29 110.38 341.11 109.49L332.69 60.55Q332.51 60.01 332.15 60.01Q331.79 60.01 331.61 60.55L323.54 109.49Q323.54 110.38 324.26 110.38Z","x":330.96,"y":89.05,"row":1},{"d":"M437.2 24.51H457.99Q458.89 24.51 459.52 25.14Q460.14 25.77 460.14 26.66V147.85Q460.14 148.75 459.52 149.37Q458.89 150 457.99 150H434.33Q432.54 150 432 148.21L409.77 78.83Q409.59 78.29 409.14 78.38Q408.7 78.47 408.7 79.01L408.87 147.85Q408.87 148.75 408.25 149.37Q407.62 150 406.72 150H385.93Q385.03 150 384.4 149.37Q383.78 148.75 383.78 147.85V26.66Q383.78 25.77 384.4 25.14Q385.03 24.51 385.93 24.51H409.41Q411.2 24.51 411.74 26.31L434.15 95.68Q434.33 96.22 434.78 96.13Q435.23 96.04 435.23 95.5L435.05 26.66Q435.05 25.77 435.67 25.14Q436.3 24.51 437.2 24.51Z","x":420.12,"y":89.05,"row":1},{"d":"M475.92 147.85V26.66Q475.92 25.77 476.55 25.14Q477.18 24.51 478.07 24.51H499.05Q499.94 24.51 500.57 25.14Q501.2 25.77 501.2 26.66V147.85Q501.2 148.75 500.57 149.37Q499.94 150 499.05 150H478.07Q477.18 150 476.55 149.37Q475.92 148.75 475.92 147.85Z","x":487.82,"y":89.05,"row":1},{"d":"M514.64 118.63V113.43Q514.64 112.53 515.27 111.91Q515.9 111.28 516.79 111.28H537.41Q538.31 111.28 538.93 111.91Q539.56 112.53 539.56 113.43V117.37Q539.56 122.93 542.43 126.34Q545.3 129.74 549.6 129.74Q553.9 129.74 556.77 126.52Q559.64 123.29 559.64 118.09Q559.64 112.71 556.05 108.86Q552.47 105 542.07 97.47Q533.11 91.02 527.55 86Q521.99 80.98 518.05 73.63Q514.1 66.28 514.1 56.6Q514.1 41.36 523.61 32.22Q533.11 23.08 548.7 23.08Q564.48 23.08 574.07 32.58Q583.66 42.08 583.66 57.5V61.8Q583.66 62.7 583.03 63.32Q582.41 63.95 581.51 63.95H560.89Q560 63.95 559.37 63.32Q558.74 62.7 558.74 61.8V56.96Q558.74 51.4 555.96 48.09Q553.18 44.77 548.7 44.77Q544.4 44.77 541.71 47.91Q539.02 51.04 539.02 56.6Q539.02 61.98 542.43 66.1Q545.83 70.23 555.87 77.58Q566.99 85.82 572.64 90.93Q578.28 96.04 581.42 102.23Q584.56 108.41 584.56 117.01Q584.56 132.79 574.88 142.11Q565.2 151.43 549.42 151.43Q539.02 151.43 531.13 147.31Q523.25 143.19 518.94 135.75Q514.64 128.31 514.64 118.63Z","x":547.47,"y":89.05,"row":1},{"d":"M643.89 24.51H664.87Q665.76 24.51 666.39 25.14Q667.02 25.77 667.02 26.66V147.85Q667.02 148.75 666.39 149.37Q665.76 150 664.87 150H643.89Q643 150 642.37 149.37Q641.74 148.75 641.74 147.85V98.91Q641.74 98.01 640.85 98.01H622.92Q622.02 98.01 622.02 98.91V147.85Q622.02 148.75 621.4 149.37Q620.77 150 619.87 150H598.9Q598 150 597.37 149.37Q596.75 148.75 596.75 147.85V26.66Q596.75 25.77 597.37 25.14Q598 24.51 598.9 24.51H619.87Q620.77 24.51 621.4 25.14Q622.02 25.77 622.02 26.66V75.42Q622.02 76.32 622.92 76.32H640.85Q641.74 76.32 641.74 75.42V26.66Q641.74 25.77 642.37 25.14Q643 24.51 643.89 24.51Z","x":630.16,"y":89.05,"row":1},{"d":"M682.8 147.85V26.66Q682.8 25.77 683.42 25.14Q684.05 24.51 684.95 24.51H705.92Q706.82 24.51 707.44 25.14Q708.07 25.77 708.07 26.66V147.85Q708.07 148.75 707.44 149.37Q706.82 150 705.92 150H684.95Q684.05 150 683.42 149.37Q682.8 148.75 682.8 147.85Z","x":694.7,"y":89.05,"row":1},{"d":"M777.45 24.51H798.24Q799.14 24.51 799.77 25.14Q800.39 25.77 800.39 26.66V147.85Q800.39 148.75 799.77 149.37Q799.14 150 798.24 150H774.58Q772.79 150 772.25 148.21L750.02 78.83Q749.84 78.29 749.39 78.38Q748.94 78.47 748.94 79.01L749.12 147.85Q749.12 148.75 748.5 149.37Q747.87 150 746.97 150H726.18Q725.28 150 724.65 149.37Q724.03 148.75 724.03 147.85V26.66Q724.03 25.77 724.65 25.14Q725.28 24.51 726.18 24.51H749.66Q751.45 24.51 751.99 26.31L774.4 95.68Q774.58 96.22 775.03 96.13Q775.48 96.04 775.48 95.5L775.3 26.66Q775.3 25.77 775.92 25.14Q776.55 24.51 777.45 24.51Z","x":760.37,"y":89.05,"row":1},{"d":"M814.38 117.55V56.96Q814.38 41.54 824.15 32.31Q833.92 23.08 850.05 23.08Q866.19 23.08 876.05 32.4Q885.9 41.72 885.9 57.14V63.95Q885.9 64.85 885.28 65.48Q884.65 66.1 883.75 66.1H862.78Q861.88 66.1 861.26 65.48Q860.63 64.85 860.63 63.95V56.78Q860.63 51.4 857.76 48.09Q854.89 44.77 850.05 44.77Q845.39 44.77 842.52 48.09Q839.65 51.4 839.65 56.78V117.73Q839.65 123.11 842.52 126.43Q845.39 129.74 850.05 129.74Q854.89 129.74 857.76 126.43Q860.63 123.11 860.63 117.73V103.39Q860.63 102.49 859.73 102.49H851.84Q850.95 102.49 850.32 101.87Q849.69 101.24 849.69 100.34V84.39Q849.69 83.49 850.32 82.86Q850.95 82.24 851.84 82.24H883.75Q884.65 82.24 885.28 82.86Q885.9 83.49 885.9 84.39V117.55Q885.9 132.97 876.05 142.2Q866.19 151.43 850.05 151.43Q833.92 151.43 824.15 142.2Q814.38 132.97 814.38 117.55Z","x":848.47,"y":89.05,"row":1},{"d":"M920.56 123.37V118.96Q920.56 118.2 921.1 117.66Q921.63 117.13 922.39 117.13H939.89Q940.65 117.13 941.18 117.66Q941.72 118.2 941.72 118.96V122.31Q941.72 127.02 944.15 129.91Q946.59 132.81 950.24 132.81Q953.89 132.81 956.32 130.07Q958.76 127.33 958.76 122.91Q958.76 118.35 955.72 115.08Q952.67 111.81 943.85 105.42Q936.24 99.94 931.52 95.68Q926.8 91.42 923.46 85.18Q920.11 78.94 920.11 70.72Q920.11 57.79 928.17 50.03Q936.24 42.27 949.48 42.27Q962.87 42.27 971.01 50.33Q979.15 58.4 979.15 71.48V75.13Q979.15 75.9 978.62 76.43Q978.08 76.96 977.32 76.96H959.82Q959.06 76.96 958.53 76.43Q958 75.9 958 75.13V71.03Q958 66.31 955.64 63.49Q953.28 60.68 949.48 60.68Q945.82 60.68 943.54 63.34Q941.26 66 941.26 70.72Q941.26 75.29 944.15 78.79Q947.04 82.29 955.56 88.53Q965 95.52 969.79 99.86Q974.58 104.2 977.25 109.45Q979.91 114.7 979.91 122Q979.91 135.39 971.69 143.3Q963.48 151.22 950.09 151.22Q941.26 151.22 934.56 147.72Q927.87 144.22 924.22 137.9Q920.56 131.59 920.56 123.37Z","x":948.43,"y":98.26,"row":2},{"d":"M988.74 121.09V72.4Q988.74 58.7 997.1 50.48Q1005.47 42.27 1019.47 42.27Q1033.47 42.27 1041.92 50.48Q1050.36 58.7 1050.36 72.4V121.09Q1050.36 134.78 1041.92 143Q1033.47 151.22 1019.47 151.22Q1005.47 151.22 997.1 143Q988.74 134.78 988.74 121.09ZM1028.91 122V71.48Q1028.91 66.61 1026.32 63.65Q1023.73 60.68 1019.47 60.68Q1015.21 60.68 1012.7 63.65Q1010.19 66.61 1010.19 71.48V122Q1010.19 126.87 1012.7 129.84Q1015.21 132.81 1019.47 132.81Q1023.73 132.81 1026.32 129.84Q1028.91 126.87 1028.91 122Z","x":1018.11,"y":98.26,"row":2},{"d":"M1061.77 119.72V45.31Q1061.77 44.55 1062.31 44.02Q1062.84 43.48 1063.6 43.48H1081.4Q1082.16 43.48 1082.7 44.02Q1083.23 44.55 1083.23 45.31V121.85Q1083.23 126.72 1085.66 129.76Q1088.1 132.81 1092.06 132.81Q1096.01 132.81 1098.37 129.76Q1100.73 126.72 1100.73 121.85V45.31Q1100.73 44.55 1101.26 44.02Q1101.79 43.48 1102.56 43.48H1120.36Q1121.12 43.48 1121.65 44.02Q1122.18 44.55 1122.18 45.31V119.72Q1122.18 134.02 1113.89 142.62Q1105.6 151.22 1092.06 151.22Q1078.36 151.22 1070.07 142.62Q1061.77 134.02 1061.77 119.72Z","x":1090.52,"y":98.26,"row":2},{"d":"M1180.46 43.48H1198.11Q1198.88 43.48 1199.41 44.02Q1199.94 44.55 1199.94 45.31V148.17Q1199.94 148.93 1199.41 149.47Q1198.88 150 1198.11 150H1178.03Q1176.51 150 1176.05 148.48L1157.18 89.59Q1157.03 89.13 1156.65 89.21Q1156.27 89.29 1156.27 89.74L1156.42 148.17Q1156.42 148.93 1155.89 149.47Q1155.36 150 1154.6 150H1136.94Q1136.18 150 1135.65 149.47Q1135.12 148.93 1135.12 148.17V45.31Q1135.12 44.55 1135.65 44.02Q1136.18 43.48 1136.94 43.48H1156.88Q1158.4 43.48 1158.86 45.01L1177.88 103.89Q1178.03 104.35 1178.41 104.27Q1178.79 104.2 1178.79 103.74L1178.64 45.31Q1178.64 44.55 1179.17 44.02Q1179.7 43.48 1180.46 43.48Z","x":1165.97,"y":98.26,"row":2},{"d":"M1213.33 148.17V45.31Q1213.33 44.55 1213.86 44.02Q1214.4 43.48 1215.16 43.48H1242.7Q1256.55 43.48 1264.92 51.55Q1273.28 59.61 1273.28 73V120.48Q1273.28 133.87 1264.92 141.94Q1256.55 150 1242.7 150H1215.16Q1214.4 150 1213.86 149.47Q1213.33 148.93 1213.33 148.17ZM1235.55 131.59 1242.4 131.44Q1246.5 131.28 1249.09 127.94Q1251.68 124.59 1251.83 119.11V74.37Q1251.83 68.59 1249.24 65.24Q1246.66 61.9 1242.24 61.9H1235.55Q1234.79 61.9 1234.79 62.66V130.83Q1234.79 131.59 1235.55 131.59Z","x":1241.4,"y":98.26,"row":2},{"d":"M1284.09 138.59Q1284.09 133.26 1287.44 129.91Q1290.78 126.57 1296.11 126.57Q1301.44 126.57 1304.78 129.91Q1308.13 133.26 1308.13 138.59Q1308.13 143.76 1304.71 147.18Q1301.28 150.61 1296.11 150.61Q1290.94 150.61 1287.51 147.18Q1284.09 143.76 1284.09 138.59Z","x":1295.35,"y":98.26,"row":2}];
const portraitGlyphs=[{"d":"M23.82 19.73V24.28Q23.82 24.52 23.66 24.68Q23.49 24.85 23.26 24.85H17.4Q17.16 24.85 17.16 25.08V51.44Q17.16 51.67 17 51.84Q16.83 52 16.6 52H11.11Q10.88 52 10.71 51.84Q10.55 51.67 10.55 51.44V25.08Q10.55 24.85 10.32 24.85H4.69Q4.45 24.85 4.29 24.68Q4.13 24.52 4.13 24.28V19.73Q4.13 19.5 4.29 19.34Q4.45 19.17 4.69 19.17H23.26Q23.49 19.17 23.66 19.34Q23.82 19.5 23.82 19.73Z","x":13.54,"y":36.05,"row":0},{"d":"M39.35 19.17H44.83Q45.07 19.17 45.23 19.34Q45.4 19.5 45.4 19.73V51.44Q45.4 51.67 45.23 51.84Q45.07 52 44.83 52H39.35Q39.11 52 38.95 51.84Q38.78 51.67 38.78 51.44V38.63Q38.78 38.4 38.55 38.4H33.86Q33.62 38.4 33.62 38.63V51.44Q33.62 51.67 33.46 51.84Q33.3 52 33.06 52H27.57Q27.34 52 27.18 51.84Q27.01 51.67 27.01 51.44V19.73Q27.01 19.5 27.18 19.34Q27.34 19.17 27.57 19.17H33.06Q33.3 19.17 33.46 19.34Q33.62 19.5 33.62 19.73V32.49Q33.62 32.73 33.86 32.73H38.55Q38.78 32.73 38.78 32.49V19.73Q38.78 19.5 38.95 19.34Q39.11 19.17 39.35 19.17Z","x":35.75,"y":36.05,"row":0},{"d":"M66.17 24.85H56.37Q56.13 24.85 56.13 25.08V32.49Q56.13 32.73 56.37 32.73H62Q62.23 32.73 62.4 32.89Q62.56 33.05 62.56 33.29V37.84Q62.56 38.07 62.4 38.24Q62.23 38.4 62 38.4H56.37Q56.13 38.4 56.13 38.63V46.09Q56.13 46.33 56.37 46.33H66.17Q66.41 46.33 66.57 46.49Q66.73 46.65 66.73 46.89V51.44Q66.73 51.67 66.57 51.84Q66.41 52 66.17 52H50.09Q49.85 52 49.69 51.84Q49.52 51.67 49.52 51.44V19.73Q49.52 19.5 49.69 19.34Q49.85 19.17 50.09 19.17H66.17Q66.41 19.17 66.57 19.34Q66.73 19.5 66.73 19.73V24.28Q66.73 24.52 66.57 24.68Q66.41 24.85 66.17 24.85Z","x":57.32,"y":36.05,"row":0},{"d":"M91.95 51.21 81.66 2.56 81.58 2.27Q81.58 1.62 82.37 1.62H91.66Q92.52 1.62 92.59 2.41L97.56 34.08Q97.63 34.37 97.78 34.37Q97.92 34.37 97.99 34.08L102.81 2.41Q102.89 1.62 103.75 1.62H112.74Q113.68 1.62 113.46 2.56L103.1 51.21Q102.96 52 102.17 52H92.88Q92.09 52 91.95 51.21Z","x":96.86,"y":27.53,"row":1},{"d":"M138.51 51.21 137.36 44.3Q137.36 43.94 136.93 43.94H127.79Q127.35 43.94 127.35 44.3L126.2 51.21Q126.13 52 125.27 52H116.85Q115.91 52 116.13 51.06L126.71 2.41Q126.85 1.62 127.64 1.62H137.36Q138.15 1.62 138.29 2.41L148.8 51.06L148.87 51.35Q148.87 52 148.08 52H139.44Q138.58 52 138.51 51.21ZM129.08 36.1H135.56Q135.92 36.1 135.85 35.74L132.46 16.09Q132.39 15.87 132.25 15.87Q132.1 15.87 132.03 16.09L128.79 35.74Q128.79 36.1 129.08 36.1Z","x":131.77,"y":27.53,"row":1},{"d":"M174.42 1.62H182.77Q183.13 1.62 183.38 1.88Q183.63 2.13 183.63 2.49V51.14Q183.63 51.5 183.38 51.75Q183.13 52 182.77 52H173.27Q172.55 52 172.33 51.28L163.41 23.43Q163.34 23.21 163.16 23.25Q162.98 23.29 162.98 23.5L163.05 51.14Q163.05 51.5 162.8 51.75Q162.55 52 162.19 52H153.84Q153.48 52 153.23 51.75Q152.97 51.5 152.97 51.14V2.49Q152.97 2.13 153.23 1.88Q153.48 1.62 153.84 1.62H163.27Q163.99 1.62 164.2 2.34L173.2 30.19Q173.27 30.41 173.45 30.37Q173.63 30.34 173.63 30.12L173.56 2.49Q173.56 2.13 173.81 1.88Q174.06 1.62 174.42 1.62Z","x":167.56,"y":27.53,"row":1},{"d":"M189.97 51.14V2.49Q189.97 2.13 190.22 1.88Q190.47 1.62 190.83 1.62H199.25Q199.61 1.62 199.86 1.88Q200.11 2.13 200.11 2.49V51.14Q200.11 51.5 199.86 51.75Q199.61 52 199.25 52H190.83Q190.47 52 190.22 51.75Q189.97 51.5 189.97 51.14Z","x":194.74,"y":27.53,"row":1},{"d":"M205.51 39.41V37.32Q205.51 36.96 205.76 36.71Q206.01 36.46 206.37 36.46H214.65Q215.01 36.46 215.26 36.71Q215.51 36.96 215.51 37.32V38.9Q215.51 41.13 216.66 42.5Q217.82 43.87 219.54 43.87Q221.27 43.87 222.42 42.57Q223.57 41.28 223.57 39.19Q223.57 37.03 222.13 35.48Q220.69 33.94 216.52 30.91Q212.92 28.32 210.69 26.31Q208.46 24.29 206.88 21.34Q205.29 18.39 205.29 14.51Q205.29 8.39 209.11 4.72Q212.92 1.05 219.18 1.05Q225.52 1.05 229.37 4.86Q233.22 8.68 233.22 14.87V16.59Q233.22 16.95 232.97 17.2Q232.71 17.46 232.35 17.46H224.08Q223.72 17.46 223.47 17.2Q223.21 16.95 223.21 16.59V14.65Q223.21 12.42 222.1 11.09Q220.98 9.76 219.18 9.76Q217.46 9.76 216.38 11.01Q215.3 12.27 215.3 14.51Q215.3 16.66 216.66 18.32Q218.03 19.97 222.06 22.93Q226.52 26.24 228.79 28.29Q231.06 30.34 232.32 32.82Q233.58 35.3 233.58 38.76Q233.58 45.09 229.69 48.83Q225.8 52.58 219.47 52.58Q215.3 52.58 212.13 50.92Q208.96 49.27 207.24 46.28Q205.51 43.29 205.51 39.41Z","x":218.69,"y":27.53,"row":1},{"d":"M257.4 1.62H265.82Q266.18 1.62 266.43 1.88Q266.68 2.13 266.68 2.49V51.14Q266.68 51.5 266.43 51.75Q266.18 52 265.82 52H257.4Q257.04 52 256.79 51.75Q256.53 51.5 256.53 51.14V31.49Q256.53 31.13 256.17 31.13H248.98Q248.62 31.13 248.62 31.49V51.14Q248.62 51.5 248.37 51.75Q248.11 52 247.75 52H239.33Q238.97 52 238.72 51.75Q238.47 51.5 238.47 51.14V2.49Q238.47 2.13 238.72 1.88Q238.97 1.62 239.33 1.62H247.75Q248.11 1.62 248.37 1.88Q248.62 2.13 248.62 2.49V22.06Q248.62 22.42 248.98 22.42H256.17Q256.53 22.42 256.53 22.06V2.49Q256.53 2.13 256.79 1.88Q257.04 1.62 257.4 1.62Z","x":251.89,"y":27.53,"row":1},{"d":"M273.01 51.14V2.49Q273.01 2.13 273.27 1.88Q273.52 1.62 273.88 1.62H282.3Q282.66 1.62 282.91 1.88Q283.16 2.13 283.16 2.49V51.14Q283.16 51.5 282.91 51.75Q282.66 52 282.3 52H273.88Q273.52 52 273.27 51.75Q273.01 51.5 273.01 51.14Z","x":277.79,"y":27.53,"row":1},{"d":"M311.01 1.62H319.36Q319.72 1.62 319.97 1.88Q320.22 2.13 320.22 2.49V51.14Q320.22 51.5 319.97 51.75Q319.72 52 319.36 52H309.86Q309.14 52 308.93 51.28L300 23.43Q299.93 23.21 299.75 23.25Q299.57 23.29 299.57 23.5L299.64 51.14Q299.64 51.5 299.39 51.75Q299.14 52 298.78 52H290.43Q290.07 52 289.82 51.75Q289.57 51.5 289.57 51.14V2.49Q289.57 2.13 289.82 1.88Q290.07 1.62 290.43 1.62H299.86Q300.58 1.62 300.79 2.34L309.79 30.19Q309.86 30.41 310.04 30.37Q310.22 30.34 310.22 30.12L310.15 2.49Q310.15 2.13 310.4 1.88Q310.65 1.62 311.01 1.62Z","x":304.16,"y":27.53,"row":1},{"d":"M325.84 38.97V14.65Q325.84 8.46 329.76 4.75Q333.68 1.05 340.16 1.05Q346.64 1.05 350.59 4.79Q354.55 8.53 354.55 14.72V17.46Q354.55 17.82 354.3 18.07Q354.05 18.32 353.69 18.32H345.27Q344.91 18.32 344.66 18.07Q344.41 17.82 344.41 17.46V14.58Q344.41 12.42 343.25 11.09Q342.1 9.76 340.16 9.76Q338.29 9.76 337.14 11.09Q335.99 12.42 335.99 14.58V39.05Q335.99 41.2 337.14 42.54Q338.29 43.87 340.16 43.87Q342.1 43.87 343.25 42.54Q344.41 41.2 344.41 39.05V33.29Q344.41 32.93 344.05 32.93H340.88Q340.52 32.93 340.27 32.68Q340.02 32.43 340.02 32.07V25.66Q340.02 25.3 340.27 25.05Q340.52 24.8 340.88 24.8H353.69Q354.05 24.8 354.3 25.05Q354.55 25.3 354.55 25.66V38.97Q354.55 45.16 350.59 48.87Q346.64 52.58 340.16 52.58Q333.68 52.58 329.76 48.87Q325.84 45.16 325.84 38.97Z","x":339.52,"y":27.53,"row":1},{"d":"M7.07 121.26V117.32Q7.07 116.64 7.55 116.17Q8.02 115.69 8.7 115.69H24.3Q24.98 115.69 25.46 116.17Q25.93 116.64 25.93 117.32V120.31Q25.93 124.51 28.1 127.09Q30.27 129.67 33.53 129.67Q36.79 129.67 38.96 127.23Q41.13 124.78 41.13 120.85Q41.13 116.78 38.41 113.86Q35.7 110.94 27.83 105.24Q21.05 100.36 16.84 96.56Q12.63 92.76 9.65 87.2Q6.66 81.64 6.66 74.31Q6.66 62.78 13.85 55.86Q21.05 48.94 32.85 48.94Q44.79 48.94 52.05 56.13Q59.31 63.32 59.31 74.99V78.24Q59.31 78.92 58.83 79.4Q58.36 79.87 57.68 79.87H42.08Q41.4 79.87 40.92 79.4Q40.45 78.92 40.45 78.24V74.58Q40.45 70.37 38.35 67.86Q36.24 65.35 32.85 65.35Q29.59 65.35 27.56 67.73Q25.52 70.1 25.52 74.31Q25.52 78.38 28.1 81.5Q30.68 84.62 38.28 90.18Q46.69 96.43 50.96 100.29Q55.24 104.16 57.61 108.84Q59.99 113.52 59.99 120.03Q59.99 131.97 52.66 139.03Q45.33 146.09 33.39 146.09Q25.52 146.09 19.55 142.96Q13.58 139.84 10.33 134.21Q7.07 128.58 7.07 121.26Z","x":31.92,"y":98.87,"row":2},{"d":"M67.86 119.22V75.8Q67.86 63.59 75.32 56.26Q82.78 48.94 95.27 48.94Q107.75 48.94 115.28 56.26Q122.81 63.59 122.81 75.8V119.22Q122.81 131.43 115.28 138.76Q107.75 146.09 95.27 146.09Q82.78 146.09 75.32 138.76Q67.86 131.43 67.86 119.22ZM103.68 120.03V74.99Q103.68 70.65 101.37 68Q99.06 65.35 95.27 65.35Q91.47 65.35 89.23 68Q86.99 70.65 86.99 74.99V120.03Q86.99 124.38 89.23 127.02Q91.47 129.67 95.27 129.67Q99.06 129.67 101.37 127.02Q103.68 124.38 103.68 120.03Z","x":94.05,"y":98.87,"row":2},{"d":"M132.99 118V51.65Q132.99 50.97 133.46 50.5Q133.94 50.02 134.61 50.02H150.49Q151.17 50.02 151.64 50.5Q152.12 50.97 152.12 51.65V119.9Q152.12 124.24 154.29 126.95Q156.46 129.67 159.99 129.67Q163.51 129.67 165.62 126.95Q167.72 124.24 167.72 119.9V51.65Q167.72 50.97 168.2 50.5Q168.67 50.02 169.35 50.02H185.22Q185.9 50.02 186.38 50.5Q186.85 50.97 186.85 51.65V118Q186.85 130.75 179.46 138.42Q172.06 146.09 159.99 146.09Q147.78 146.09 140.38 138.42Q132.99 130.75 132.99 118Z","x":158.62,"y":98.87,"row":2},{"d":"M238.82 50.02H254.56Q255.24 50.02 255.71 50.5Q256.19 50.97 256.19 51.65V143.37Q256.19 144.05 255.71 144.53Q255.24 145 254.56 145H236.65Q235.29 145 234.88 143.64L218.06 91.13Q217.92 90.73 217.58 90.79Q217.25 90.86 217.25 91.27L217.38 143.37Q217.38 144.05 216.91 144.53Q216.43 145 215.75 145H200.01Q199.33 145 198.86 144.53Q198.39 144.05 198.39 143.37V51.65Q198.39 50.97 198.86 50.5Q199.33 50.02 200.01 50.02H217.79Q219.14 50.02 219.55 51.38L236.51 103.89Q236.65 104.29 236.99 104.23Q237.33 104.16 237.33 103.75L237.19 51.65Q237.19 50.97 237.67 50.5Q238.14 50.02 238.82 50.02Z","x":225.89,"y":98.87,"row":2},{"d":"M268.13 143.37V51.65Q268.13 50.97 268.6 50.5Q269.08 50.02 269.76 50.02H294.31Q306.66 50.02 314.12 57.21Q321.59 64.4 321.59 76.34V118.68Q321.59 130.62 314.12 137.81Q306.66 145 294.31 145H269.76Q269.08 145 268.6 144.53Q268.13 144.05 268.13 143.37ZM287.94 128.58 294.04 128.45Q297.71 128.31 300.01 125.33Q302.32 122.34 302.45 117.46V77.56Q302.45 72.41 300.15 69.42Q297.84 66.44 293.91 66.44H287.94Q287.26 66.44 287.26 67.12V127.9Q287.26 128.58 287.94 128.58Z","x":293.16,"y":98.87,"row":2},{"d":"M331.22 134.82Q331.22 130.07 334.21 127.09Q337.19 124.1 341.94 124.1Q346.69 124.1 349.67 127.09Q352.66 130.07 352.66 134.82Q352.66 139.44 349.61 142.49Q346.55 145.54 341.94 145.54Q337.33 145.54 334.27 142.49Q331.22 139.44 331.22 134.82Z","x":341.27,"y":98.87,"row":2}];
const clampUnit=x=>Math.max(0,Math.min(1,x));
const smoothUnit=x=>{x=clampUnit(x);return x*x*(3-2*x);};
export function inscribeProgress(phase){return smoothUnit((phase-.20)/.40);}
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
 overlay.className='admission';overlay.dataset.preparing='true';overlay.dataset.introStyle='inscribed';overlay.dataset.sequence='pressure';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / STUDIO STUDY</span><strong>Tuning the<br>listening room.</strong><div class="preparation-spectrum" aria-hidden="true"><div class="preparation-spectrum__rail"><span>STUDIO / 004</span><span>ILLUSTRATIVE SIGNAL</span></div><svg viewBox="0 0 320 115" focusable="false"><path d="M6 57C34 57 43 19 72 19S115 95 144 95 187 19 216 19 259 57 314 57"/><path d="M6 57C38 57 51 34 80 34S122 80 152 80 192 34 224 34 275 57 314 57"/><path d="M6 57C40 57 55 43 90 43S126 71 161 71 197 43 240 43 280 57 314 57"/></svg><div class="preparation-spectrum__bands"><i></i><i></i><i></i><i></i><i></i></div></div><small>'+ (new URLSearchParams(location.search).get('scene')!=='photo'?'Preparing real-time geometry and material lighting.':'Preparing the approved studio photograph.') +' Audio is off until you choose it.</small></div><div class="admission__compatibility" role="status">STUDIO IMAGE UNAVAILABLE · AUDIO EXPERIMENT STILL WORKS</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__exposure" aria-hidden="true"><i></i><i></i></div><div class="admission__shutter" aria-hidden="true"></div><div class="admission__register"><span class="admission__identity"><b>V/S</b> THE VANISHING SOUND</span><span>THE LISTENING EXPERIMENT <i></i></span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionRouteGradient" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#efdbc1"/><stop offset=".25" stop-color="#eab78d"/><stop offset=".51" stop-color="#dec1a2"/><stop offset=".76" stop-color="#d6cbbc"/><stop offset="1" stop-color="#c2deeb"/></linearGradient></defs><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>REAL AUDIO IN STUDIO</span></div></div><svg class="admission__scribe-endpoint" aria-hidden="true" viewBox="0 0 1 1"><circle r="3.2" class="admission__scribe-point"/></svg><div class="admission__inscription" aria-hidden="true"><div class="admission__inscription-label"><span><i></i> 01 / LISTEN</span><span>STEREO → MONO</span></div><svg class="admission__inscribed-title" viewBox="0 0 1320 160" aria-hidden="true"><defs><linearGradient id="inscribe-ink" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#eeb18b"/><stop offset=".30" stop-color="#78d8ed"/><stop offset=".67" stop-color="#ab9dff"/><stop offset="1" stop-color="#9ae5c0"/></linearGradient></defs><g class="admission__glyphs"></g></svg><p class="admission__inscription-caption">A study of sound and silence. <strong>Scroll into the studio.</strong></p><div class="admission__spectrum-line"><i></i><i></i><i></i><i></i></div></div><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__scroll-hint" aria-hidden="true"><span></span>Scroll to enter</div><div class="admission__actions"><button type="button" class="admission__cue" hidden aria-label="Enter studio and play selected recording">Enter with music</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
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
  activeGlyphs=next;title.setAttribute('viewBox',portrait?'0 0 360 154':'0 0 1320 160');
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
  overlay.dataset.pressureBeat=prog<.20?'listen':prog<.60?'assemble':prog<.76?'return':'ready';
  overlay.style.setProperty('--pressure-beat',prog.toFixed(4));
  overlay.style.setProperty('--pressure-join',smoothUnit((prog-.59)/.17).toFixed(4));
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
        join=smoothUnit((prog-.59)/.17);
  const dx=px+(mx-px)*join,dy=py+(my-py)*join,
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
