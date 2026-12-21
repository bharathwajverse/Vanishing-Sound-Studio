// Three material-led art directions. Keep monitor cabinet and PCM hues independent from UI color.
const make=(name,room,panel,secondary,accent,text,muted,border,ambient,scene)=>Object.freeze({name,room,panel,secondary,accent,text,muted,border,ambient,...scene});
export const THEMES=Object.freeze({
 analog:make('Analog / Charcoal & Brass','#191A17','#292B25','#DFD6C2','#C9AF7D','#F8F4EA','#C4BDB0','#858478','#383A35',{
  back:'#282A26',deep:'#1D201D',entry:'#222421',wall:'#343631',felt:'#42443D',canvas:'#79766C',desk:'#514A3F',practical:'#F1DCC0',rim:'#E0E2DA'
 }),
 mineral:make('Mineral / Petrol & Copper','#111D22','#26373B','#BACFD2','#FF987D','#F3F8F7','#B0C1C2','#819596','#354044',{
  back:'#29373C',deep:'#1C292E',entry:'#253239',wall:'#39484D',felt:'#495659',canvas:'#7D8989',desk:'#56544D',practical:'#F3DDD0',rim:'#C6DCE0'
 }),
 archive:make('Archive / Walnut & Copper','#221D18','#302A24','#E5D7C1','#E3A58A','#F8F4EC','#C6BDB2','#999085','#40362E',{
  back:'#3A3028',deep:'#26201B',entry:'#2D261F',wall:'#51483F',felt:'#625B50',canvas:'#918271',desk:'#615143',practical:'#F1DCC0',rim:'#E1D7C8',
  proof:Object.freeze({room:'#E9E3D6',panel:'#E0DACB',text:'#242C29',secondary:'#754B36',accent:'#8A4C35',onAccent:'#F5F3E9',muted:'#596159',border:'#686D64',left:'#754725',right:'#355D87',output:'#1D6A55'})
 })
});
export const ALIASES=Object.freeze({ink:'analog',navy:'mineral',slate:'archive'});
export const themeName=value=>Object.hasOwn(THEMES,value)?value:Object.hasOwn(ALIASES,value)?ALIASES[value]:'archive';
export const getTheme=value=>THEMES[themeName(value)];
export const bootTheme=()=>getTheme(typeof document==='undefined'?'archive':document.documentElement.dataset.theme);
