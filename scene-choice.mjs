/** Optional real modeled studio is loaded only for the explicit 3D direction.
 * Preserve the approved photo and the same audio/proof controller in both directions.
 * A failed/late model cannot take over a running photo or restart admission. */
export function mountSceneChoice({requested='photo',mountPhoto,loadModel,world,visual,status,timeoutMs=9000,schedule=setTimeout,unschedule=clearTimeout}={}){
 if(requested!=='3d')return mountPhoto({world,visual,status});
 let active=null,kind='loading',disposed=false,failed=false,timer=0,resolveReady;
 const pendingView=typeof document!=='undefined'&&world?.append?document.createElement('div'):null;
 if(pendingView){pendingView.className='model-pending-view';pendingView.setAttribute('aria-hidden','true');pendingView.innerHTML='<div class="model-pending-view__line"><svg viewBox="0 0 340 72" focusable="false"><path d="M0 36C30 36 38 10 65 10S109 62 140 62 184 10 215 10 260 36 340 36"/></svg></div><span>REAL-TIME STUDIO / PREPARING GEOMETRY</span>';world.append(pendingView);}
 const removePending=()=>pendingView?.remove();
 const ready=new Promise(r=>resolveReady=r),pending={p:0,entry:0,exact:false,sample:null,reset:false};
 const call=(n,...a)=>active?.[n]?.(...a);
 const apply=()=>{if(pending.reset)call('reset');call('setEntryProgress',pending.entry);call('place',pending.p);call('setExact',pending.exact);if(pending.sample)call('update',...pending.sample);};
 function setKind(k){kind=k;visual.dataset.scene=k;if(k!=='loading-model')removePending();else status.textContent='3D STUDIO / PREPARING';if(k==='model')visual.dataset.renderer='webgl';if(k==='photo-fallback'){visual.dataset.renderer='photo';status.textContent='APPROVED PHOTO / 3D FALLBACK';}}
 function settle(ok){if(disposed)return;clear();resolveReady(!!ok);}
 function clear(){if(timer){unschedule(timer);timer=0;}}
 async function fallback(){if(disposed||failed)return;failed=true;clear();active?.dispose?.();active=null;setKind('photo-fallback');try{active=mountPhoto({world,visual,status});apply();const ok=await active.ready;if(!disposed&&kind==='photo-fallback')settle(ok);}catch{settle(false);}}
 async function begin(){try{
  const mod=await loadModel();if(disposed||failed)return;
  const model=await mod.mountRealStudio({world,visual,status,onModelLost:fallback});
  if(disposed||failed){model?.dispose?.();return;}active=model;
  if(!active||await active.ready===false){await fallback();return;}
  if(disposed||failed||active!==model){model?.dispose?.();return;}
  setKind('model');apply();settle(true);
 }catch{await fallback();}}
 setKind('loading-model');timer=schedule(fallback,timeoutMs);void begin();
 return {ready,
  place(p){pending.p=p;call('place',p);/* Native scroll stays responsive. Preserve intent and apply latest position when ready. */},setEntryProgress(t){pending.entry=t;call('setEntryProgress',t);},setExact(v){pending.exact=!!v;call('setExact',v);},
  update(...a){pending.sample=a;call('update',...a);},refresh(){call('refresh');},clearRecording(){pending.sample=null;call('clearRecording');},reset(){pending.reset=true;pending.p=0;pending.entry=0;pending.sample=null;call('reset');},
  openingAnchors(rect){return kind==='model'?call('openingAnchors',rect):null;},
  inspect(){return {...(call('inspect')||{}),scene:kind,renderer:kind==='model'?'webgl-model':kind==='photo-fallback'?'photo-fallback':'loading-model'};},
  dispose(){if(disposed)return;disposed=true;clear();removePending();active?.dispose?.();active=null;resolveReady(false);}
 };
}
