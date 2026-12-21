// Three material-led art directions. Keep monitor cabinet and PCM hues independent from UI color.
const make=(name,room,panel,secondary,accent,text,muted,border,ambient,scene)=>Object.freeze({name,room,panel,secondary,accent,text,muted,border,ambient,...scene});
export const THEMES=Object.freeze({
 analog:make('Ink Black / Peach Fizz & Lime Soda','#101014','#242126','#FFC6A5','#C2F970','#F5F7FA','#AAB8C8','#93837D','#363037',{
  back:'#282A26',deep:'#1D201D',entry:'#222421',wall:'#343631',felt:'#42443D',canvas:'#79766C',desk:'#514A3F',practical:'#F1DCC0',rim:'#E0E2DA',
  proof:Object.freeze({room:'#F8F2EE',panel:'#F0E7DF',text:'#292329',secondary:'#854B33',accent:'#355D16',onAccent:'#F5FFE9',muted:'#635B60',border:'#867973',left:'#754725',right:'#355D87',output:'#1D6A55'})
 }),
 mineral:make('Midnight Navy / Glacier Blue & Coral Red','#081629','#122842','#A6DFFF','#FF7469','#F5F7FA','#AAB8C8','#718DAA','#263D56',{
  back:'#263D56',deep:'#172B41',entry:'#253239',wall:'#39484D',felt:'#495659',canvas:'#7D8989',desk:'#56544D',practical:'#F3DDD0',rim:'#D0E9FA',
  proof:Object.freeze({room:'#F3F7FB',panel:'#E8F0F7',text:'#172A3D',secondary:'#325878',accent:'#9C3029',onAccent:'#FFF5F3',muted:'#4D657B',border:'#718294',left:'#754725',right:'#355D87',output:'#1D6A55'})
 }),
 archive:make('Dusk Slate / Ember Orange & Volt Green','#192331','#2B3849','#FFAA66','#73FC96','#F5F7FA','#AAB8C8','#8292A8','#344457',{
  back:'#3A3028',deep:'#26201B',entry:'#2D261F',wall:'#51483F',felt:'#625B50',canvas:'#918271',desk:'#615143',practical:'#F1DCC0',rim:'#E1D7C8',
  proof:Object.freeze({room:'#F0F4F8',panel:'#E4EAF0',text:'#202D3C',secondary:'#874315',accent:'#245F37',onAccent:'#F3FFF5',muted:'#515F70',border:'#738193',left:'#754725',right:'#355D87',output:'#1D6A55'})
 })
});
export const ALIASES=Object.freeze({ink:'analog',navy:'mineral',slate:'archive'});
export const themeName=value=>Object.hasOwn(THEMES,value)?value:Object.hasOwn(ALIASES,value)?ALIASES[value]:'mineral';
export const getTheme=value=>THEMES[themeName(value)];
export const bootTheme=()=>getTheme(typeof document==='undefined'?'mineral':document.documentElement.dataset.theme);
