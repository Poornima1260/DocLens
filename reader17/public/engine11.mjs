var qt=Object.defineProperty,zt=Object.defineProperties,Wt=Object.getOwnPropertyDescriptors,le=Object.getOwnPropertySymbols,lt=Object.prototype.hasOwnProperty,ct=Object.prototype.propertyIsEnumerable,Ee=(t,e)=>(e=Symbol[t])?e:Symbol.for("Symbol."+t),Bt=Math.pow,Me=(t,e,n)=>e in t?qt(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n,A=(t,e)=>{for(var n in e||(e={}))lt.call(e,n)&&Me(t,n,e[n]);if(le)for(var n of le(e))ct.call(e,n)&&Me(t,n,e[n]);return t},j=(t,e)=>zt(t,Wt(e)),Be=(t,e)=>{var n={};for(var r in t)lt.call(t,r)&&e.indexOf(r)<0&&(n[r]=t[r]);if(t!=null&&le)for(var r of le(t))e.indexOf(r)<0&&ct.call(t,r)&&(n[r]=t[r]);return n},p=(t,e,n)=>Me(t,typeof e!="symbol"?e+"":e,n),u=(t,e,n)=>new Promise((r,s)=>{var a=l=>{try{i(n.next(l))}catch(c){s(c)}},o=l=>{try{i(n.throw(l))}catch(c){s(c)}},i=l=>l.done?r(l.value):Promise.resolve(l.value).then(a,o);i((n=n.apply(t,e)).next())}),J=function(t,e){this[0]=t,this[1]=e},Te=(t,e,n)=>{var r=(o,i,l,c)=>{try{var d=n[o](i),h=(i=d.value)instanceof J,_=d.done;Promise.resolve(h?i[0]:i).then(m=>h?r(o==="return"?o:"next",i[1]?{done:m.done,value:m.value}:m,l,c):l({value:m,done:_})).catch(m=>r("throw",m,l,c))}catch(m){c(m)}},s=o=>a[o]=i=>new Promise((l,c)=>r(o,i,l,c)),a={};return n=n.apply(t,e),a[Ee("asyncIterator")]=()=>a,s("next"),s("throw"),s("return"),a},ut=(t,e,n)=>(e=t[Ee("asyncIterator")])?e.call(t):(t=t[Ee("iterator")](),e={},n=(r,s)=>(s=t[r])&&(e[r]=a=>new Promise((o,i,l)=>(a=s.call(t,a),l=a.done,Promise.resolve(a.value).then(c=>o({value:c,done:l}),i)))),n("next"),n("return"),e),dt={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},ht=1179993927,ft="general.alignment",$t="split.no",mt="split.count",Gt="split.tensors.count",Ht={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},pt=class extends Error{},Vt=class{constructor(t){this.bytes=t,p(this,"pos",0),p(this,"view"),this.view=new DataView(t.buffer,t.byteOffset,t.byteLength)}need(t){if(this.pos+t>this.bytes.byteLength)throw new pt}u32(){this.need(4);let t=this.view.getUint32(this.pos,!0);return this.pos+=4,t}u16(){this.need(2);let t=this.view.getUint16(this.pos,!0);return this.pos+=2,t}u64(){this.need(8);let t=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,t}skip(t){this.need(t),this.pos+=t}str(){let t=this.u64();this.need(t);let e=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+t));return this.pos+=t,e}skipValue(t){if(t===8)this.skip(this.u64());else if(t===9){let e=this.u32(),n=this.u64();if(e===8||e===9)for(let r=0;r<n;r++)this.skipValue(e);else this.skip(n*this.typeSize(e))}else this.skip(this.typeSize(t))}slice(t){return this.bytes.slice(t,this.pos)}typeSize(t){let e=Ht[t];if(e===void 0)throw new Error(`Unknown GGUF type ${t}`);return e}},Jt=t=>{let e=new Vt(t);if(e.u32()!==ht)throw new Error("Not a GGUF file");let n=e.u32();if(n<2)throw new Error(`Unsupported GGUF version ${n}`);let r=e.u64(),s=e.u64(),a=[],o=32,i=0,l="",c="";for(let _=0;_<s;_++){let m=e.pos,f=e.str(),g=e.u32();f===ft&&g===4?o=e.u32():f===mt&&g===2?i=e.u16():f==="general.architecture"&&g===8?l=e.str():f==="general.type"&&g===8?c=e.str():e.skipValue(g),a.push({key:f,raw:e.slice(m)})}let d=[];for(let _=0;_<r;_++){let m=e.pos,f=e.str(),g=e.u32();e.skip(g*8+4);let x=e.slice(m);d.push({name:f,raw:x,offset:e.u64()})}let h=Math.ceil(e.pos/o)*o;return{version:n,splitCount:i,arch:l,type:c,kvs:a,tensors:d,alignment:o,dataStart:h}},_t=t=>u(void 0,null,function*(){let e=8388608;for(;;){e=Math.min(e,t.size);let n=new Uint8Array(yield t.slice(0,e).arrayBuffer());try{return Jt(n)}catch(r){if(!(r instanceof pt)||e===t.size)throw r;e*=4}}}),Yt=t=>u(void 0,null,function*(){let e=yield _t(t);return{arch:e.arch,type:e.type,splitCount:e.splitCount,tensorNames:e.tensors.map(n=>n.name)}}),Kt=class{constructor(){p(this,"parts",[]),p(this,"length",0)}bytes(t){this.parts.push(t),this.length+=t.byteLength}num(t,e,n){let r=new Uint8Array(e);n(new DataView(r.buffer)),this.bytes(r)}u16(t){this.num(t,2,e=>e.setUint16(0,t,!0))}u32(t){this.num(t,4,e=>e.setUint32(0,t,!0))}i32(t){this.num(t,4,e=>e.setInt32(0,t,!0))}u64(t){this.num(t,8,e=>e.setBigUint64(0,BigInt(t),!0))}str(t){let e=new TextEncoder().encode(t);this.u64(e.byteLength),this.bytes(e)}finish(t){let e=Math.ceil(this.length/t)*t,n=new Uint8Array(e),r=0;for(let s of this.parts)n.set(s,r),r+=s.byteLength;return n}},Qt=t=>u(void 0,null,function*(){let{maxFileSize:e,shardSize:n}=dt;if(t.size<e)return[t];let r=yield _t(t);if(r.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:s,alignment:a,dataStart:o}=r,i=t.size-o,l=[],c=0;s.forEach((m,f)=>{let g=f+1<s.length?s[f+1].offset:i;if(g<m.offset||f===0&&m.offset!==0)throw new Error("GGUF tensors are not stored in order");(l.length===0||g-c>n)&&(l.push([]),c=m.offset),l[l.length-1].push(m)});let d=r.kvs.find(m=>m.key===ft),h=(t.name||"model").replace(/\.gguf$/i,""),_=m=>String(m).padStart(5,"0");return l.map((m,f)=>{let g=m[0].offset,x=f+1<l.length?l[f+1][0].offset:i,y=f===0?r.kvs.filter(O=>!O.key.startsWith("split.")):d?[d]:[],b=new Kt;b.u32(ht),b.u32(r.version),b.u64(m.length),b.u64(y.length+3);for(let O of y)b.bytes(O.raw);b.str($t),b.u32(2),b.u16(f),b.str(mt),b.u32(2),b.u16(l.length),b.str(Gt),b.u32(5),b.i32(s.length);for(let O of m)b.bytes(O.raw),b.u64(O.offset-g);let P=b.finish(a),L=t.slice(o+g,o+x);return new File([P,L],`${h}-${_(f+1)}-of-${_(l.length)}.gguf`)})}),gt=1,yt={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"bool",name:"moe_cpu",isNullable:!0},{type:"bool",name:"moe_disk",isNullable:!0},{type:"int",name:"moe_cache_mib",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},te=new Uint8Array([71,76,85,69]),Ue=0,Xt=1,Zt=2,en=3,tn=4,nn=5,rn=6,sn=7,an=8,on=9,ln=10,wt={str:tn,int:Zt,float:en,bool:Xt,raw:nn,arr_str:on,arr_int:sn,arr_float:an,arr_bool:rn,arr_raw:ln,null:Ue};function cn(t){let e=0,n=new DataView(t.buffer),r=()=>{let y=n.getUint32(e,!0);return e+=4,y},s=()=>{let y=n.getInt32(e,!0);return e+=4,y},a=()=>{let y=n.getFloat32(e,!0);return e+=4,y},o=()=>r()!==0,i=y=>{let b=y??r(),P=new TextDecoder().decode(t.slice(e,e+b));return e+=b,P},l=()=>{let y=r(),b=t.slice(e,e+y);return e+=y,b},c=y=>{let b=r(),P=new Array(b);for(let L=0;L<b;L++)P[L]=y();return P},d=()=>null,h=y=>{switch(y.type){case"str":return i();case"int":return s();case"float":return a();case"bool":return o();case"raw":return l();case"arr_str":return c(i);case"arr_int":return c(s);case"arr_float":return c(a);case"arr_bool":return c(o);case"arr_raw":return c(l);case"null":return d()}},_=t[0]===te[0]&&t[1]===te[1]&&t[2]===te[2]&&t[3]===te[3];if(e+=4,!_)throw new Error("Invalid magic number");if(r()!==gt)throw new Error("Invalid version number");let f=i(8),g=yt[f];if(!g)throw new Error(`Unknown message name: ${f}`);let x={_name:f};for(let y of g.fields){let b=r();if(b===Ue){if(!y.isNullable)throw new Error(`${f}: Expect field ${y.name} to be non-nullable`);x[y.name]=null;continue}if(b!==wt[y.type])throw new Error(`${f}: Expect field ${y.name} to have type ${y.type}`);x[y.name]=h(y)}return x}function un(t){let e=yt[t._name];if(!e)throw new Error(`Unknown message name: ${t._name}`);let n=[],r=f=>{let g=new ArrayBuffer(4);new DataView(g).setUint32(0,f,!0),n.push(new Uint8Array(g))},s=f=>{let g=new ArrayBuffer(4);new DataView(g).setInt32(0,f,!0),n.push(new Uint8Array(g))},a=f=>{let g=new ArrayBuffer(4);new DataView(g).setFloat32(0,f,!0),n.push(new Uint8Array(g))},o=f=>{r(f?1:0)},i=f=>{let g=new TextEncoder().encode(f);r(g.byteLength),n.push(g)},l=f=>{r(f.byteLength),n.push(f)},c=(f,g)=>{r(f.length);for(let x of f)g(x)},d=()=>{};n.push(te),r(gt);{let f=new TextEncoder().encode(t._name);n.push(f)}for(let f of e.fields){let g=t[f.name];if(!f.isNullable&&g==null)throw new Error(`${t._name}: Expect field ${f.name} to be non-nullable`);if(g==null){r(Ue);continue}switch(r(wt[f.type]),f.type){case"str":i(g);break;case"int":s(g);break;case"float":a(g);break;case"bool":o(g);break;case"raw":l(g);break;case"arr_str":c(g,i);break;case"arr_int":c(g,s);break;case"arr_float":c(g,a);break;case"arr_bool":c(g,o);break;case"arr_raw":c(g,l);break;case"null":d();break}}let h=n.reduce((f,g)=>f+g.byteLength,0),_=new Uint8Array(h),m=0;for(let f of n)_.set(f,m),m+=f.byteLength;return _}var Zn=new TextDecoder,$e=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,Ge=t=>{let e=t.match($e);return e?{baseURL:t.replace($e,""),current:parseInt(e[1]),total:parseInt(e[2])}:{baseURL:t,current:1,total:1}},dn=t=>{t.every(n=>!!n.name)&&t.length>1&&t.sort((r,s)=>{let a=Ge(r.name),o=Ge(s.name);return a.current-o.current})},hn=t=>new Promise(e=>setTimeout(e,t)),He=t=>typeof document>"u"?new URL(t,self.location.href).href:new URL(t,document.baseURI).href,Ve=(t,e)=>Array(Math.max(e-String(t).length+1,0)).join("0")+t,_e=t=>t.reduce((e,n)=>e+n,0),ue=t=>!!t?.startsWith,bt="mmproj.gguf",vt="draft.gguf",Je=t=>u(void 0,null,function*(){let e;try{e=yield Yt(t)}catch{return{role:"model"}}if(e.arch==="clip")return{role:"mmproj"};if(e.type==="adapter")return{role:"lora"};if(e.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(e.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(e.splitCount<=1){let n=new Set,r=new Set;for(let s of e.tensorNames){let a=s.match(/^blk\.(\d+)\.(nextn\.)?/);a&&(n.add(a[1]),a[2]&&r.add(a[1]))}if(r.size>0&&[...n].every(s=>r.has(s)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),fn=(t,e,...n)=>u(void 0,[t,e,...n],function*(r,s,a=[]){let o=[],i=null,l=null,c=[...a],d=(x,y)=>{if(l)throw new Error("More than one speculative draft model is given");l={blob:x,spec_type:y}};if(s){let x=yield Je(s);d(s,x.role==="draft"?x.spec_type:"draft-simple")}for(let x of r){let y=yield Je(x);if(y.role==="mmproj"){if(i)throw new Error("More than one mmproj file is given");i=x}else y.role==="lora"?c.push(x):y.role==="draft"?d(x,y.spec_type):o.push(x)}if(o.length===0)throw new Error("No model file is given");o.length===1&&o.splice(0,1,...yield Qt(o[0])),dn(o);let h=o.map((x,y)=>({blob:x,name:`model-${Ve(y+1,5)}-of-${Ve(o.length,5)}.gguf`})),_=i?{blob:i,name:bt}:null,m=l,f=m?{blob:m.blob,name:vt,spec_type:m.spec_type}:null,g=c.map((x,y)=>({blob:x,name:`lora-${y+1}.gguf`}));return{llm:h,mmproj:_,draft:f,loras:g,all:[...h,..._?[_]:[],...f?[{blob:f.blob,name:f.name}]:[],...g]}}),Ye=()=>(t=>u(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(t)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),mn=()=>u(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),pn=()=>u(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),ce=()=>!!WebAssembly.Suspending,Ke=()=>!!navigator.gpu,kt=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),_n=()=>u(void 0,null,function*(){if(!(yield mn()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield pn()))throw new Error("WebAssembly runtime does not support SIMD")}),ge=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),gn=/^.*\.gguf(?:\?.*)?$/,yn=t=>gn.test(t),xt=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),At=t=>{let e=URL.createObjectURL(ue(t)?new Blob([t],{type:"text/javascript"}):t);return new Worker(e,{type:"module"})},wn=t=>(...e)=>{let n=[],r,s;return n.push(new Promise((a,o)=>{r=a,s=o})),t(...e,(a,o,i)=>{if(i){s(i);return}r([a,o]),n.push(new Promise((l,c)=>{r=l,s=c}))}),(function(){return Te(this,null,function*(){let a;for(let o=0,i=!1;!i;o++)[a,i]=yield new J(n[o]),delete n[o],a!==void 0&&(yield a)})})()},Re=t=>ce()||t,bn=()=>!ce()||!kt(),Qe=16,ye={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584,singleThreadMemMax:4096},we="b13358-08c00f2",vn=`// Start the main llama.cpp
let wllamaMalloc;
let wllamaStart;
let wllamaAction;
let wllamaExit;
let wllamaDebug;
let wllamaRpcServe;

let Module = null;
let lastStack = '';
let isAborted = false;
let hasMultithread = false;

//////////////////////////////////////////////////////////////
// UTILS
//////////////////////////////////////////////////////////////

// send message back to main thread
const msg = (data, transfer) => postMessage(data, transfer);

// Convert CPP log into JS log
const cppLogToJSLog = (line) => {
  const matched = line.match(/@@(DEBUG|INFO|WARN|ERROR)@@(.*)/);
  return !!matched
    ? {
        level: (matched[1] === 'INFO' ? 'debug' : matched[1]).toLowerCase(),
        text: matched[2],
      }
    : { level: 'log', text: line };
};

const getHeapU8 = () => {
  const buffer = Module.wasmMemory.buffer;
  return new Uint8Array(buffer);
};

// Get module config that forwards stdout/err to main thread
const getWModuleConfig = (_argMainScriptBlob, wasmModule) => {
  var pathConfig = RUN_OPTIONS.pathConfig;
  var pthreadPoolSize = RUN_OPTIONS.nbThread;
  var argMainScriptBlob = _argMainScriptBlob;

  hasMultithread = pthreadPoolSize > 1;

  msg({
    verb: 'console.debug',
    args: [
      \`Multithread enabled: \${hasMultithread}, pthreadPoolSize: \${pthreadPoolSize}\`,
    ],
  });

  if (!pathConfig['wllama.wasm']) {
    throw new Error('"wllama.wasm" is missing in pathConfig');
  }
  return {
    noInitialRun: true,
    // wasm is compiled by main thread; onSuccess needs the module to share it with pthreads
    instantiateWasm: function (imports, onSuccess) {
      WebAssembly.instantiate(wasmModule, imports)
        .then((instance) => onSuccess(instance, wasmModule))
        .catch(handleError);
      return {};
    },
    print: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      msg({ verb: 'console.log', args: [text] });
    },
    printErr: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      if (text.startsWith('@@STACK@@')) {
        lastStack = text.slice('@@STACK@@'.length);
        return;
      }
      const logLine = cppLogToJSLog(text);
      msg({ verb: 'console.' + logLine.level, args: [logLine.text] });
    },
    locateFile: function (filename, basePath) {
      const p = pathConfig[filename];
      const truncate = (str) =>
        str.length > 128 ? \`\${str.substr(0, 128)}...\` : str;
      if (filename.match(/wllama\\.worker\\.js/)) {
        msg({
          verb: 'console.error',
          args: [
            '"wllama.worker.js" is removed from v2.2.1. Hint: make sure to clear browser\\'s cache.',
          ],
        });
      } else {
        msg({
          verb: 'console.debug',
          args: [\`Loading "\${filename}" from "\${truncate(p)}"\`],
        });
        return p;
      }
    },
    mainScriptUrlOrBlob: hasMultithread
      ? argMainScriptBlob
      : 'throw new Error("Multithreading is not enabled")',
    pthreadPoolSize: hasMultithread ? pthreadPoolSize : 0,
    wasmMemory: hasMultithread ? getWasmMemory() : null,
    onAbort: function (reason) {
      isAborted = true;
      rpcFailAll();
      // the reason can be an Error (for example a failed wasm instantiate)
      const message = reason?.message ?? String(reason);
      msg({ verb: 'signal.abort', args: ['abort', message, lastStack, null] });
    },
    onExit: function (code) {
      isAborted = true;
      const callstack = new Error().stack.toString();
      msg({
        verb: 'signal.abort',
        args: ['abort', 'exit(' + code + ')', callstack, null],
      });
    },
  };
};

// Get the memory to be used by wasm. (Only used in multi-thread mode)
// Because we have a weird OOM issue on iOS, we need to try some values
// See: https://github.com/emscripten-core/emscripten/issues/19144
//      https://github.com/godotengine/godot/issues/70621
const getWasmMemory = () => {
  let minBytes = 128 * 1024 * 1024;
  let maxBytes = 4096 * 1024 * 1024;
  let stepBytes = 128 * 1024 * 1024;
  while (maxBytes > minBytes) {
    try {
      const wasmMemory = new WebAssembly.Memory({
        initial: minBytes / 65536,
        maximum: maxBytes / 65536,
        shared: true,
      });
      return wasmMemory;
    } catch (e) {
      maxBytes -= stepBytes;
      continue; // retry
    }
  }
  throw new Error('Cannot allocate WebAssembly.Memory');
};

//////////////////////////////////////////////////////////////
// MODEL FILES
//////////////////////////////////////////////////////////////

// name -> { size, blob }. The worker has the blob only without async read, see _wllama_js_file_read_sync
const fsFiles = {};

// Called from EM_JS stub in cpp/wllama-patch.cpp, returns -1 if there is no such file
const _wllama_js_file_size = (path) =>
  fsFiles[_stripModelsPrefix(path)]?.size ?? -1;

//////////////////////////////////////////////////////////////
// ASYNC FILE READ
//////////////////////////////////////////////////////////////

let isAwaitReading = false;
let pendingReadPromise = null;
let pendingReadResolve = null;
let pendingReadReject = null;

const _stripModelsPrefix = (path) => path.replace(/^\\/?models\\//, '');

// reads are split in chunks of READ_CHUNK at most (postMessage cannot send an ArrayBuffer bigger than 2GB).
// Each chunk is a new ArrayBuffer, garbage once copied to the heap: small chunks keep that garbage small while loading.
// llama.cpp uploads the weights to the GPU and to rpc workers in reads of 1MB, one round trip to the main thread each,
// so sequential reads get a read-ahead that grows (8 times the read, then 4 times more each time) up to READ_CHUNK; other reads (small tensors, the loader jumps between them) get only what they ask for
const READ_CHUNK = 32 * 1024 * 1024;
let readAhead = null; // { name, offset, bytes }: the rest of the last chunk
let seqName = null; // the next sequential read is name at seqNext
let seqNext = -1;
let seqWindow = 0;

// Files of the OPFS cache are read with a sync access handle, straight into the heap: no Blob, no round trip to the main thread
// (12-25x faster on Android). It is opened when needed and closed after each wasm call, so the cache can change the file in between
const opfsFiles = {}; // name -> { path (in OPFS), size, access, failed }

// returns the number of bytes read, or -1 to read the Blob instead
const opfsRead = async (name, offset, req_size, out_ptr) => {
  const f = opfsFiles[name];
  if (!f || f.failed) return -1;
  try {
    if (!f.access) {
      let dir = await navigator.storage.getDirectory();
      for (const d of f.path.slice(0, -1))
        dir = await dir.getDirectoryHandle(d);
      const handle = await dir.getFileHandle(f.path[f.path.length - 1]);
      f.access = await handle.createSyncAccessHandle({ mode: 'read-only' });
      if (f.access.getSize() !== f.size) {
        throw new Error('the file in the cache changed');
      }
      if (!f.used) {
        f.used = true;
        msg({
          verb: 'console.debug',
          args: [\`Reading \${name} with an OPFS sync access handle\`],
        });
      }
    }
    return f.access.read(getHeapU8().subarray(out_ptr, out_ptr + req_size), {
      at: offset,
    });
  } catch (err) {
    // for example: another tab has the file open, or the browser does not have sync access handles
    f.failed = true;
    msg({
      verb: 'console.warn',
      args: [
        \`Cannot read \${name} with an OPFS sync access handle, reading the Blob instead: \${err}\`,
      ],
    });
    return -1;
  }
};

const opfsCloseAll = () => {
  for (const f of Object.values(opfsFiles)) {
    if (f.access) {
      try {
        f.access.close();
      } catch {}
      f.access = null;
    }
  }
};

// Called from EM_ASYNC_JS stub in cpp/wllama-patch.cpp (path is already a JS string)
const _wllama_js_file_read = async (path, offset, req_size, out_ptr) => {
  const name = _stripModelsPrefix(path);
  const n = await opfsRead(name, offset, req_size, out_ptr);
  if (n >= 0) return n;
  let total = 0;
  while (total < req_size) {
    const pos = offset + total;
    const left = req_size - total;
    const ra = readAhead;
    if (
      ra &&
      ra.name === name &&
      pos >= ra.offset &&
      pos < ra.offset + ra.bytes.length
    ) {
      const start = pos - ra.offset;
      const n = Math.min(left, ra.bytes.length - start);
      getHeapU8().set(ra.bytes.subarray(start, start + n), out_ptr + total);
      total += n;
      seqName = name;
      seqNext = pos + n;
      continue;
    }
    const sequential = name === seqName && pos === seqNext;
    seqWindow = sequential ? Math.max(seqWindow * 4, left * 8) : 0;
    const size = Math.min(READ_CHUNK, Math.max(left, seqWindow));
    const bytes = await readFileBytes(name, pos, size);
    const n = Math.min(left, bytes.length);
    getHeapU8().set(bytes.subarray(0, n), out_ptr + total);
    total += n;
    readAhead = bytes.length > n ? { name, offset: pos, bytes } : null;
    seqName = name;
    seqNext = pos + n;
    if (n < left && bytes.length < size) break; // end of file
  }
  return total;
};

const readFileBytes = async (name, offset, req_size) => {
  pendingReadPromise = new Promise((res, rej) => {
    pendingReadResolve = res;
    pendingReadReject = rej;
  });
  isAwaitReading = true;

  postMessage({ verb: 'fs.read_req', args: [name, offset, req_size] });

  let data;
  try {
    data = await pendingReadPromise;
  } finally {
    isAwaitReading = false;
    pendingReadPromise = null; // do not keep the read buffer alive
    pendingReadResolve = null;
    pendingReadReject = null;
  }
  return new Uint8Array(data);
};

// Called from EM_JS stub in cpp/wllama-patch.cpp. Without async read (no JSPI, not compat), the wasm cannot wait for the main thread,
// so the worker reads the Blob itself. Returns the number of bytes read, or -1 on error
const _wllama_js_file_read_sync = (path, offset, req_size, out_ptr) => {
  const name = _stripModelsPrefix(path);
  try {
    const reader = new FileReaderSync();
    const blob = fsFiles[name].blob;
    let total = 0;
    while (total < req_size) {
      const pos = offset + total;
      const size = Math.min(READ_CHUNK, req_size - total);
      const bytes = new Uint8Array(
        reader.readAsArrayBuffer(blob.slice(pos, pos + size))
      );
      getHeapU8().set(bytes, out_ptr + total);
      total += bytes.length;
      if (bytes.length < size) break; // end of file
    }
    return total;
  } catch (err) {
    msg({ verb: 'console.error', args: [\`Cannot read \${name}: \${err}\`] });
    return -1;
  }
};

//////////////////////////////////////////////////////////////
// MAIN CODE
//////////////////////////////////////////////////////////////

const callWrapper = (name, ret, args, isAsync) => {
  const fn = Module.cwrap(
    name,
    ret,
    args,
    isAsync ? { async: true } : undefined
  );
  return async (action, req) => {
    // console.log(\`Calling \${name} with action:\`, action, 'and req:', req);
    let result;
    try {
      if (args.length === 2) {
        result = isAsync ? await fn(action, req) : fn(action, req);
      } else {
        result = fn();
      }
    } catch (ex) {
      console.error(ex);
      throw ex;
    }
    return result;
  };
};

// re-entering the wasm while a call is suspended (JSPI / asyncify) corrupts its state, so only one call runs at a time and the rest wait in the queue
let wasmCallBusy = false;
const wasmCallQueue = [];

const runWasmCall = async (callbackId, fn) => {
  if (isAborted) {
    // the wasm is dead, fail fast instead of calling into it
    msg({ callbackId, err: 'wllama has crashed, please reload the module' });
    return;
  }
  if (wasmCallBusy) {
    wasmCallQueue.push({ callbackId, fn });
    return;
  }
  wasmCallBusy = true;
  try {
    await fn();
  } finally {
    opfsCloseAll();
    wasmCallBusy = false;
    if (isAborted) {
      // do not touch the wasm again after it aborted; the main thread already rejected the queued tasks
      wasmCallQueue.length = 0;
    } else {
      const next = wasmCallQueue.shift();
      if (next) runWasmCall(next.callbackId, next.fn);
    }
  }
};

const runAction = async (data) => {
  const { args, callbackId } = data;
  const argAction = args[0];
  const argEncodedMsg = args[1];
  try {
    // >>> 0: a wasm32 pointer above 2GB arrives as a negative number
    const inputPtr = (await wllamaMalloc(argEncodedMsg.byteLength, 0)) >>> 0;
    // copy data to wasm heap
    const inputBuffer = new Uint8Array(
      getHeapU8().buffer,
      Number(inputPtr),
      argEncodedMsg.byteLength
    );
    inputBuffer.set(argEncodedMsg, 0);
    const outputPtr = (await wllamaAction(argAction, inputPtr)) >>> 0;
    if (!Number(outputPtr)) {
      msg({
        callbackId,
        err: \`Action "\${argAction}" failed, see the native log\`,
      });
      return;
    }
    // length of output buffer is written at the first 4 bytes of input buffer
    const outputLen = new Uint32Array(
      getHeapU8().buffer,
      Number(inputPtr),
      1
    )[0];
    // copy the output buffer to JS heap
    const outputBuffer = new Uint8Array(outputLen);
    const outputSrcView = new Uint8Array(
      getHeapU8().buffer,
      Number(outputPtr),
      outputLen
    );
    outputBuffer.set(outputSrcView, 0); // copy it
    msg({ callbackId, result: outputBuffer }, [outputBuffer.buffer]);
  } catch (err) {
    handleError(err);
  }
};

function handleError(err) {
  // If WASM already aborted, onAbort already sent signal.abort; skip to avoid
  // re-reporting the resulting WebAssembly.RuntimeError as a JS exception.
  if (isAborted) return;

  const message = err ? err.message || String(err) : 'Unknown error';
  const stack = err ? err.stack || String(err) : '';
  msg({
    verb: 'signal.abort',
    args: ['exception', message, stack, err],
  });
}

onmessage = async (e) => {
  if (!e.data) return;
  const { verb, args, callbackId } = e.data;

  // fs.read_res arrives while wasm is JSPI-suspended; resolve the pending promise.
  if (verb === 'fs.read_res') {
    if (pendingReadResolve) {
      pendingReadResolve(args[0]);
    }
    return;
  }

  // Guard: while awaiting a file read, reject any other incoming task.
  if (isAwaitReading) {
    if (callbackId) {
      msg({
        callbackId,
        err: 'Worker is suspended waiting for file data (JSPI)',
      });
    }
    return;
  }

  if (!callbackId) {
    msg({ verb: 'console.error', args: ['callbackId is required', e.data] });
    return;
  }

  if (verb === 'module.init') {
    const argMainScriptBlob = args[0];
    const argUseAsyncFile = args[1];
    const argWasmModule = args[2];
    const argRpc = args[3]; // { env, channels } of the rpc workers
    try {
      Module = getWModuleConfig(argMainScriptBlob, argWasmModule);
      if (argRpc) {
        rpcSetChannels(argRpc.channels);
        // ggml-rpc does its I/O in a thread per server: send the channels to the pthread workers, and add one thread per server (the exception to the pool size rule, see README-dev.md)
        const BaseWorker = self.Worker;
        self.Worker = class extends BaseWorker {
          constructor(...a) {
            super(...a);
            this.postMessage({ cmd: 'wllamaRpc', channels: argRpc.channels });
          }
        };
        if (Module.pthreadPoolSize) {
          Module.pthreadPoolSize += argRpc.channels.length;
        }
      }
      Module.preRun = () => {
        if (argUseAsyncFile) {
          Module.ENV['USE_ASYNC_FILE'] = '1';
        }
        Object.assign(Module.ENV, argRpc?.env ?? {});
      };
      Module.onRuntimeInitialized = () => {
        // async call once module is ready
        // init cwrap
        const pointer = 'number';
        // TODO: note sure why emscripten cannot bind if there is only 1 argument
        wllamaMalloc = callWrapper('wllama_malloc', pointer, [
          'number',
          pointer,
        ]);
        wllamaStart = callWrapper('wllama_start', 'string', [], true);
        wllamaAction = callWrapper(
          'wllama_action',
          pointer,
          ['string', pointer],
          true
        );
        wllamaExit = callWrapper('wllama_exit', 'string', []);
        wllamaDebug = callWrapper('wllama_debug', 'string', []);
        wllamaRpcServe = Module.cwrap(
          'wllama_rpc_serve',
          null,
          ['number', 'number'],
          { async: true }
        );
        msg({ callbackId, result: null });
      };
      wModuleInit();
    } catch (err) {
      handleError(err);
    }
    return;
  }

  if (verb === 'fs.add') {
    const [argFilename, argSize, argBlob, argOpfsPath] = args;
    fsFiles[argFilename] = { size: argSize, blob: argBlob };
    if (argOpfsPath) {
      opfsFiles[argFilename] = {
        path: argOpfsPath,
        size: argSize,
        access: null,
        failed: false,
      };
    }
    msg({ callbackId, result: null });
    return;
  }

  // rpc worker: serve the CPU backend to the main wasm, this call never returns
  if (verb === 'rpc.serve') {
    const [port, nThreads] = args;
    msg({ callbackId, result: null });
    wllamaRpcServe(port, nThreads).catch((err) => {
      rpcFailAll();
      handleError(err);
    });
    return;
  }

  if (verb === 'wllama.start') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaStart();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.action') {
    await runWasmCall(callbackId, () => runAction(e.data));
    return;
  }

  if (verb === 'wllama.exit') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaExit();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.debug') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaDebug();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }
};
`,kn=`let accessHandle;
let fileHandler;
let writePos = 0;
let abortController = new AbortController();

// keep the first \`offset\` bytes, the next writes go after them
async function openFile(filename, offset = 0) {
  const opfsRoot = await navigator.storage.getDirectory();
  const cacheDir = await opfsRoot.getDirectoryHandle('cache', { create: true });
  fileHandler = await cacheDir.getFileHandle(filename, { create: true });
  accessHandle = await fileHandler.createSyncAccessHandle();
  accessHandle.truncate(offset);
  writePos = offset;
}

async function writeFile(buf) {
  await writeFileAt(buf, writePos);
  writePos += buf.byteLength;
}

async function writeFileAt(buf, pos) {
  let n;
  try {
    n = accessHandle.write(buf, { at: pos });
  } catch (e) {
    // iOS Safari can close the handle in the middle of a download, open a new one and try once more
    if (e?.name !== 'InvalidStateError') throw e;
    accessHandle = await fileHandler.createSyncAccessHandle();
    n = accessHandle.write(buf, { at: pos });
  }
  // Chrome stops a file at 2000MB in an incognito window, the write returns a wrong count instead of throwing
  if (n !== buf.byteLength) {
    throw new DOMException(
      \`Cannot write past \${pos} bytes, the storage is full\`,
      'QuotaExceededError'
    );
  }
}

async function closeFile() {
  accessHandle.flush();
  accessHandle.close();
}

async function writeTextFile(filename, str) {
  await openFile(filename);
  await writeFile(new TextEncoder().encode(str));
  await closeFile();
}

const throttled = (func, delay) => {
  let lastRun = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastRun > delay) {
      lastRun = now;
      func.apply(null, args);
    }
  };
};

const assertNonNull = (val) => {
  if (val === null || val === undefined) {
    throw new Error('OPFS Worker: Assertion failed');
  }
};

// respond to main thread
const resOK = () => postMessage({ ok: true });
const resProgress = (loaded, total) =>
  postMessage({ progress: { loaded, total } });
const resErr = (err) => postMessage({ err });

onmessage = async (e) => {
  try {
    if (!e.data) return;

    /**
     * @param {Object} e.data
     *
     * Fine-control FS actions:
     * - { action: 'open', filename: 'string', offset: number }
     * - { action: 'write', buf: ArrayBuffer }
     * - { action: 'close' }
     *
     * Simple write API:
     * - { action: 'write-simple', filename: 'string', buf: ArrayBuffer }
     *
     * Download API:
     * - { action: 'download', url: 'string', filename: 'string', options: Object, metadataFileName: 'string' }
     * - { action: 'download-abort' }
     */
    const {
      action,
      filename,
      buf,
      url,
      options,
      metadataFileName,
      metadataAdditional,
    } = e.data;

    if (action === 'open') {
      assertNonNull(filename);
      await openFile(filename, e.data.offset ?? 0);
      return resOK();
    } else if (action === 'write') {
      assertNonNull(buf);
      await writeFile(buf);
      return resOK();
    } else if (action === 'write-at') {
      assertNonNull(buf);
      await writeFileAt(buf, e.data.pos);
      return resOK();
    } else if (action === 'close') {
      await closeFile();
      return resOK();
    } else if (action === 'write-simple') {
      assertNonNull(filename);
      assertNonNull(buf);
      await openFile(filename);
      await writeFile(buf);
      await closeFile();
      return resOK();
    } else if (action === 'download') {
      assertNonNull(url);
      assertNonNull(filename);
      assertNonNull(metadataFileName);
      assertNonNull(options);
      assertNonNull(options.aborted);
      abortController = new AbortController();
      if (options.aborted) abortController.abort();
      const response = await fetch(url, {
        ...options,
        signal: abortController.signal,
      });
      const contentLength = response.headers.get('content-length');
      const etag = (response.headers.get('etag') || '').replace(
        /[^A-Za-z0-9]/g,
        ''
      );
      const total = parseInt(contentLength, 10);
      const reader = response.body.getReader();
      await openFile(filename);
      let loaded = 0;
      const throttledProgress = throttled(resProgress, 100);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        await writeFile(value);
        throttledProgress(loaded, total);
      }
      resProgress(total, total); // 100% done
      await closeFile();
      // make sure this is in-sync with CacheEntryMetadata
      await writeTextFile(
        metadataFileName,
        JSON.stringify({
          originalURL: url,
          originalSize: total,
          etag,
          ...metadataAdditional,
        })
      );
      return resOK();
    } else if (action === 'download-abort') {
      if (abortController) {
        abortController.abort();
      }
      return;
    }

    throw new Error('OPFS Worker: Invalid action', e.data);
  } catch (err) {
    return resErr(err);
  }
};
`,xn=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
// A read back of a WebGPU canvas makes Firefox poll the device at once, and the poll also resolves our pending promises.
// So after each wait starts, we draw a 1x1 WebGPU canvas into a 2D canvas. See "Patches" in README-dev.md
(() => {
  if (
    typeof GPUAdapter === 'undefined' ||
    !/Firefox\\//.test(navigator.userAgent)
  ) {
    return;
  }

  let device = null;
  let gpuCanvas = null;
  let gpuCtx = null;
  let ctx2d = null;

  const requestDevice = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = async function (...args) {
    device = await requestDevice.apply(this, args);
    return device;
  };

  const poll = () => {
    if (!device) {
      return;
    }
    try {
      if (!gpuCanvas) {
        gpuCanvas = new OffscreenCanvas(1, 1);
        gpuCtx = gpuCanvas.getContext('webgpu');
        gpuCtx.configure({
          device,
          format: navigator.gpu.getPreferredCanvasFormat(),
          alphaMode: 'opaque',
        });
        ctx2d = new OffscreenCanvas(1, 1).getContext('2d');
      }
      // without new work on the canvas, Firefox gives the last frame and does not poll
      const encoder = device.createCommandEncoder();
      encoder
        .beginRenderPass({
          colorAttachments: [
            {
              view: gpuCtx.getCurrentTexture().createView(),
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        })
        .end();
      device.queue.submit([encoder.finish()]);
      ctx2d.drawImage(gpuCanvas, 0, 0);
    } catch (e) {
      // stop polling, the waits use the 100 ms timer again
      console.warn('wllama: WebGPU poll patch disabled:', e);
      device = null;
    }
  };

  const onSubmittedWorkDone = GPUQueue.prototype.onSubmittedWorkDone;
  GPUQueue.prototype.onSubmittedWorkDone = function (...args) {
    const promise = onSubmittedWorkDone.apply(this, args);
    poll();
    return promise;
  };

  const mapAsync = GPUBuffer.prototype.mapAsync;
  GPUBuffer.prototype.mapAsync = function (...args) {
    const promise = mapAsync.apply(this, args);
    poll();
    return promise;
  };
})();
`,Xe=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
// this code runs in the main worker and in the pthread workers: on the client, ggml-rpc does its I/O in its own thread

// a channel links the client wasm to one server wasm, see cpp/wllama-rpc-transport.cpp
// int32 header: connection id, closed connection id, head and tail of the client->server and server->client rings,
// accepted connection id, and a flag set when the server is gone
const RPC_CONN = 0;
const RPC_CLOSED = 1;
const RPC_RING_IDX = [2, 3, 4, 5];
const RPC_ACCEPTED = 6;
const RPC_FAILED = 7;
const RPC_HEADER_BYTES = 64;
const RPC_WAIT_MS = 100;
const rpcChannels = {}; // port -> channel

// main worker: Module.wasmMemory; pthread worker: the emscripten global wasmMemory
const rpcHeapU8 = () =>
  new Uint8Array(
    (typeof wasmMemory !== 'undefined' ? wasmMemory : Module.wasmMemory).buffer
  );

const rpcSetChannels = (channels) => {
  for (const { port, sab, role } of channels) {
    const cap = (sab.byteLength - RPC_HEADER_BYTES) / 2; // power of 2
    const c2s = {
      head: 2,
      tail: 3,
      data: new Uint8Array(sab, RPC_HEADER_BYTES, cap),
    };
    const s2c = {
      head: 4,
      tail: 5,
      data: new Uint8Array(sab, RPC_HEADER_BYTES + cap, cap),
    };
    rpcChannels[port] = {
      hdr: new Int32Array(sab, 0, RPC_HEADER_BYTES / 4),
      cap,
      tx: role === 'client' ? c2s : s2c,
      rx: role === 'client' ? s2c : c2s,
      served: 0,
    };
  }
};

const rpcIsOpen = (ch, conn) =>
  Atomics.load(ch.hdr, RPC_CONN) === conn &&
  Atomics.load(ch.hdr, RPC_CLOSED) !== conn &&
  Atomics.load(ch.hdr, RPC_FAILED) === 0;

const rpcWakeAll = (hdr) => {
  for (const i of [RPC_CONN, ...RPC_RING_IDX, RPC_ACCEPTED]) {
    Atomics.notify(hdr, i);
  }
};

const _wllama_rpc_has = (port) => (rpcChannels[port] ? 1 : 0);

// server: wait for the next connection from the client
// the previous connection is done here, so the rings are reset here and not by the client:
// otherwise the server could still read the new connection's data for the previous one
const _wllama_rpc_accept = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  while (true) {
    const conn = Atomics.load(ch.hdr, RPC_CONN);
    if (conn > ch.served) {
      ch.served = conn;
      for (const i of RPC_RING_IDX) Atomics.store(ch.hdr, i, 0);
      Atomics.store(ch.hdr, RPC_ACCEPTED, conn);
      Atomics.notify(ch.hdr, RPC_ACCEPTED);
      return conn;
    }
    Atomics.wait(ch.hdr, RPC_CONN, conn, RPC_WAIT_MS);
  }
};

// client: start a new connection, and wait for the server to accept it (it resets the rings)
const _wllama_rpc_connect = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  const conn = Atomics.add(ch.hdr, RPC_CONN, 1) + 1;
  // the server can be waiting for data of the previous connection
  rpcWakeAll(ch.hdr);
  while (true) {
    if (Atomics.load(ch.hdr, RPC_FAILED) !== 0) return 0;
    const accepted = Atomics.load(ch.hdr, RPC_ACCEPTED);
    // a newer connection was accepted: this one is already closed
    if (accepted >= conn) return accepted === conn ? conn : 0;
    Atomics.wait(ch.hdr, RPC_ACCEPTED, accepted, RPC_WAIT_MS);
  }
};

// head and tail count bytes and wrap at 2^31, (head - tail) | 0 is still the used size
const _wllama_rpc_send = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, tx } = ch;
  let done = 0;
  while (done < size) {
    if (!rpcIsOpen(ch, conn)) return 0;
    const head = Atomics.load(hdr, tx.head);
    const tail = Atomics.load(hdr, tx.tail);
    const free = cap - ((head - tail) | 0);
    if (free === 0) {
      Atomics.wait(hdr, tx.tail, tail, RPC_WAIT_MS);
      continue;
    }
    const pos = head & (cap - 1);
    const n = Math.min(free, size - done, cap - pos);
    tx.data.set(rpcHeapU8().subarray(ptr + done, ptr + done + n), pos);
    Atomics.store(hdr, tx.head, (head + n) | 0);
    Atomics.notify(hdr, tx.head);
    done += n;
  }
  return 1;
};

const _wllama_rpc_recv = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, rx } = ch;
  let done = 0;
  while (done < size) {
    const head = Atomics.load(hdr, rx.head);
    const tail = Atomics.load(hdr, rx.tail);
    const used = (head - tail) | 0;
    if (used === 0) {
      if (!rpcIsOpen(ch, conn)) return 0;
      Atomics.wait(hdr, rx.head, head, RPC_WAIT_MS);
      continue;
    }
    const pos = tail & (cap - 1);
    const n = Math.min(used, size - done, cap - pos);
    rpcHeapU8().set(rx.data.subarray(pos, pos + n), ptr + done);
    Atomics.store(hdr, rx.tail, (tail + n) | 0);
    Atomics.notify(hdr, rx.tail);
    done += n;
  }
  return 1;
};

const _wllama_rpc_close = (port, conn) => {
  const ch = rpcChannels[port];
  if (!ch) return;
  Atomics.store(ch.hdr, RPC_CLOSED, conn);
  rpcWakeAll(ch.hdr);
};

// server: the wasm failed, so the client fails its pending and next calls instead of waiting forever
const rpcFailAll = () => {
  for (const ch of Object.values(rpcChannels)) {
    Atomics.store(ch.hdr, RPC_FAILED, 1);
    rpcWakeAll(ch.hdr);
  }
};

// pthread workers get the channels as their first message, see the Worker wrapper in llama-cpp.js
self.addEventListener('message', (e) => {
  if (e.data?.cmd === 'wllamaRpc') {
    rpcSetChannels(e.data.channels);
    e.stopImmediatePropagation();
  }
});
`,Nt=new WeakMap,An=t=>Nt.get(t),Nn=class{isSupported(){var t;return typeof navigator<"u"&&"storage"in navigator&&!!((t=navigator.storage)!=null&&t.getDirectory)}read(t){return u(this,null,function*(){try{let r=yield(yield(yield se()).getFileHandle(t)).getFile();return Nt.set(r,[Et,t]),r}catch{return null}})}write(t,e,n,r=0){return u(this,null,function*(){let s=yield Ze(t,r),a=e.getReader();try{for(;;){let{done:o,value:i}=yield a.read();if(o)break;yield s.write(i)}}finally{yield s.close()}})}canWriteAt(){return!0}openWriter(t,e){return u(this,null,function*(){let n=yield Ze(t,e),r=Promise.resolve(),s=a=>r=r.then(a,a);return{write:(a,o)=>s(()=>n.writeAt(a,o)),close:()=>s(()=>n.close())}})}getSize(t){return u(this,null,function*(){try{return(yield(yield(yield se()).getFileHandle(t)).getFile()).size}catch{return-1}})}list(){return u(this,null,function*(){let t=yield se(),e=[];try{for(var n=ut(t.entries()),r,s,a;r=!(s=yield n.next()).done;r=!1){let[o,i]=s.value;if(i.kind==="file"){let l=yield i.getFile();e.push({key:o,size:l.size})}}}catch(o){a=[o]}finally{try{r&&(s=n.return)&&(yield s.call(n))}finally{if(a)throw a[0]}}return e})}delete(t){return u(this,null,function*(){try{yield(yield se()).removeEntry(t)}catch(e){if(e?.name!=="NotFoundError")throw e}})}},Et="cache";function se(){return u(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(Et,{create:!0})})}function Ze(t,e){return u(this,null,function*(){let n=At(kn),r,s;n.onmessage=o=>{o.data.ok?r(null):o.data.err&&s(o.data.err)},n.onerror=o=>{var i;return s?.((i=o.message)!=null?i:o)};let a=o=>new Promise((i,l)=>{r=i,s=l,n.postMessage(o,xt()?void 0:{transfer:"buf"in o&&o.buf?[o.buf.buffer]:[]})});return yield a({action:"open",filename:t,offset:e}),{write:o=>a({action:"write",buf:o}),writeAt:(o,i)=>a({action:"write-at",buf:i,pos:o}),close:()=>u(this,null,function*(){yield a({action:"close"}),n.terminate()})}})}var En="fs.read_req",et="wllama_js",Mn=`
if (!WebAssembly.Suspending) {
  // JSPI not available - stubs that keep the import/export tables valid.
  // Suspending wraps imports: identity is fine since async imports won't be called.
  WebAssembly.Suspending = function (fn) {
    // console.log(fn.toString());
    return fn;
  };
  // promising wraps exports: must return a Promise so ccall's ret.then() works.
  WebAssembly.promising = function (fn) {
    return function (...args) {
      try {
        return Promise.resolve(fn(...args));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  };
}
`,be=class{constructor(t,e,n,r){p(this,"resources"),p(this,"logger"),p(this,"suppressNativeLog"),p(this,"taskQueue",[]),p(this,"taskId",1),p(this,"resultQueue",[]),p(this,"busy",!1),p(this,"exited",!1),p(this,"failure"),p(this,"exitCtrl",new AbortController),p(this,"worker"),p(this,"multiThread"),p(this,"nbThread"),p(this,"useAsyncFile"),p(this,"fileBlobs",new Map),this.resources=t,this.nbThread=e,this.multiThread=e>0,this.logger=r,this.suppressNativeLog=n,this.useAsyncFile=Re(t.compat)}compileWasm(){return u(this,null,function*(){let t=this.resources.wasmPath,e=()=>fetch(t,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(e())}catch(r){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${r}; falling back to ArrayBuffer instantiation`)}let n=yield e();if(!n.ok)throw new Error(`Failed to fetch wasm from ${t}`);return yield WebAssembly.compile(yield n.arrayBuffer())})}getModuleCode(t){return u(this,null,function*(){let e;if(this.resources.jsPath)if(this.resources.jsPath.code)e=this.resources.jsPath.code;else if(ue(this.resources.jsPath)){let n=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!n.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);e=yield n.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(t);return e.includes("var Module")?e:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(t))})}getEmbeddedModuleCode(t){let e=WebAssembly.Module.customSections(t,et);if(e.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${et}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(e[0])}throwIfExited(){if(this.exited)throw new w("The model was unloaded","model_not_loaded")}moduleInit(t,e){return u(this,null,function*(){let n,r;try{n=yield this.compileWasm(),r=Mn+(yield this.getModuleCode(n))}catch(l){throw this.throwIfExited(),l}this.throwIfExited(),this.resources.noWebGPU&&(r='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+r);let s=r.replace("var Module","var ___Module"),a={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},o=[`const RUN_OPTIONS = ${JSON.stringify(a)};`,xn,`function wModuleInit() { ${s}; return Module; }`,Xe,vn].join(`;

`);this.worker=At(o),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=l=>{let c=typeof l.message=="string"&&l.message?l.message:"Wllama worker failed";this.abort(c,""),this.logger.error(l)};let i=yield this.pushTask({verb:"module.init",args:[new Blob([Xe,`;
`,r],{type:"text/javascript"}),this.useAsyncFile,n,e],callbackId:this.taskId++});for(let l of t)yield this.fileAdd(l.name,l.blob.size,this.useAsyncFile?void 0:l.blob,this.useAsyncFile?An(l.blob):void 0),this.useAsyncFile&&this.fileBlobs.set(l.name,l.blob);return i})}wllamaStart(){return u(this,null,function*(){let t=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(t)})}wllamaAction(t,e){return u(this,null,function*(){let n=un(e),r=yield this.pushTask({verb:"wllama.action",args:[t,n],callbackId:this.taskId++}),s=cn(r);if(s._name==="erro_evt")throw new w(s.message,"inference_error");return s})}wllamaExit(){return u(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new w("The model was unloaded","model_not_loaded"))})}rpcServe(t,e){return u(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[t,e],callbackId:this.taskId++})})}wllamaDebug(){return u(this,null,function*(){let t=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(t)})}fileAdd(t,e,n,r){return u(this,null,function*(){yield this.pushTask({verb:"fs.add",args:[t,e,n,r],callbackId:this.taskId++})})}fileReadResponse(t,e,n){return u(this,null,function*(){try{let r=this.fileBlobs.get(t);if(!r)throw new Error(`blob not found for name="${t}"`);let a=yield r.slice(e,e+n).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[a]},{transfer:[a]})}catch(r){this.logger.error("fileReadResponse failed, terminating worker:",r),this.abort(`File read failed: ${r}`,r.stack||"")}})}parseResult(t){let e=JSON.parse(t);if(e&&e.error)throw new it("Unknown error, please see console.log","");return e}pushTask(t,e){return new Promise((n,r)=>{if(this.exited){r(new w("The model was unloaded","model_not_loaded"));return}if(this.failure){r(this.failure);return}this.taskQueue.push({resolve:n,reject:r,param:t,buffers:e}),this.runTaskLoop()})}runTaskLoop(){return u(this,null,function*(){var t;if(!this.busy){for(this.busy=!0;;){let e=this.taskQueue.shift();if(!e)break;this.resultQueue.push(e),this.worker.postMessage(e.param,xt()?void 0:{transfer:(t=e.buffers)!=null?t:[]})}this.busy=!1}})}onRecvMsg(t){if(!t.data)return;let{verb:e,args:n}=t.data;if(e&&e.startsWith("console.")){if(this.suppressNativeLog)return;e.endsWith("debug")&&this.logger.debug(...n),e.endsWith("log")&&this.logger.log(...n),e.endsWith("warn")&&this.logger.warn(...n),e.endsWith("error")&&this.logger.error(...n);return}else if(e==="signal.abort"){let[o,i,l,c]=n,h=(typeof i=="string"?i:typeof i?.message=="string"?i.message:"Wllama runtime aborted").replace("Build with -sASSERTIONS for more info.",""),_=typeof l=="string"?l:"";o==="abort"&&(h=`(ABORT) ${h}`,_=_.replace(/\|/g,`
`)),this.abort(h,_,o!=="exception");try{c&&this.logger.error(c),this.logger.error(`Stack trace (${o}):
`+_)}catch{}return}if(e===En){let[o,i,l]=n;this.fileReadResponse(o,i,l).catch(()=>{});return}let{callbackId:r,result:s,err:a}=t.data;if(r){let o=this.resultQueue.findIndex(i=>i.param.callbackId===r);if(o!==-1){let i=this.resultQueue.splice(o,1)[0];a?i.reject(a):i.resolve(s)}else this.logger.error(`Cannot find waiting task with callbackId = ${r}`)}}abort(t,e,n=!0){var r,s;let a=new it(t.length==0?"(unknown error)":t,e);n&&((r=this.worker)==null||r.terminate(),this.worker=void 0,(s=this.failure)!=null||(this.failure=a)),this.rejectAll(a)}rejectAll(t){for(this.busy=!1;this.resultQueue.length>0;){let e=this.resultQueue.pop();if(!e)break;e.reject(t)}for(;this.taskQueue.length>0;){let e=this.taskQueue.pop();if(!e)break;e.reject(t)}}},Se="https://huggingface.co",Rn=["Q4_K_M","Q8_0"];function Sn(t,e){return u(this,null,function*(){var n;let r=`${Se}/api/models/${t}/tree/main?recursive=true`,s={Accept:"application/json"};e&&(s.Authorization=`Bearer ${e}`);let a=yield fetch(r,{headers:s});if(!a.ok){let o=a.statusText;try{o=(n=(yield a.json()).error)!=null?n:o}catch{}throw new Error(`HF API error (${a.status}): ${o}`)}return a.json()})}function ve(t,e){let n=e.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!n)return e;let r=`${n[1]}-00001-of-${n[3]}.gguf`;return t.some(s=>s.path===r)?r:e}function tt(t,e,n){let r=t.filter(s=>{if(s.type!=="file"||!s.path.toLowerCase().endsWith(".gguf"))return!1;let a=s.path.toLowerCase().includes("mmproj");return n?a:!a});if(r.length===0)return null;if(e){let s=e.toUpperCase(),a=r.find(o=>o.path.toUpperCase().includes(s));return a?ve(r,a.path):null}for(let s of Rn){let a=r.find(o=>o.path.toUpperCase().includes(s));if(a)return ve(r,a.path)}return ve(r,r[0].path)}function Cn(t){return u(this,null,function*(){let{repo:e,file:n,quant:r,mmprojFile:s,mmprojQuant:a,hfToken:o}=t,l=!n||a!==void 0&&!s?yield Sn(e,o):[],c=n??tt(l,r,!1);if(!c)throw new Error(`No GGUF file found in repo "${e}"`);let d={url:`${Se}/${e}/resolve/main/${c}`};if(s||a!==void 0){let h=s??tt(l,a,!0);h&&(d.mmprojUrl=`${Se}/${e}/resolve/main/${h}`)}if(o){let h=new URLSearchParams({token:o});d.url+=`?${h}`,d.mmprojUrl&&(d.mmprojUrl+=`?${h}`)}return d})}function Tn(t,e,n){return u(this,null,function*(){if(n?.throwIfAborted(),!t.includes("/resolve/"))return;let r=t.replace("/resolve/","/raw/");try{let a=(yield fetch(r,{headers:e,signal:n??null}).then(o=>o.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return a?a[1]:void 0}catch{n?.throwIfAborted();return}})}function ke(t){return{algorithm:"SHA-256",value:t}}var Un=class{constructor(){p(this,"notAllowed",!1)}isSupported(){var t;return!this.notAllowed&&typeof navigator<"u"&&typeof((t=navigator.crossOriginStorage)==null?void 0:t.getFileHandle)=="function"}read(t){return u(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(ke(t))).getFile()}catch(e){return this.checkNotAllowed(e),null}})}write(t,e){return u(this,null,function*(){let r=yield(yield navigator.crossOriginStorage.getFileHandle(ke(t),{create:!0,origins:"*"}).catch(a=>{throw this.checkNotAllowed(a),a})).createWritable(),s=e.getReader();try{for(;;){let{done:a,value:o}=yield s.read();if(a)break;yield r.write(o)}}finally{yield r.close()}})}getSize(t){return u(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(ke(t))).getFile()).size}catch(e){return this.checkNotAllowed(e),-1}})}checkNotAllowed(t){t?.name==="NotAllowedError"&&(this.notAllowed=!0)}list(){return u(this,null,function*(){throw new Error("not implemented")})}delete(t){return u(this,null,function*(){throw new Error("not implemented")})}},In=class{constructor(){p(this,"cos",new Un),p(this,"priv",new Nn)}isSupported(){return this.priv.isSupported()}read(t,e){return u(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let n=yield this.cos.read(e.sha256);if(n)return n}return this.priv.read(t)})}write(t,e,n,r=0){return u(this,null,function*(){if(n?.sha256&&this.cos.isSupported()){if(r>0)throw new Error("COS backend cannot write at an offset");try{yield this.cos.write(n.sha256,e);return}catch(s){if(this.cos.isSupported())throw s}}yield this.priv.write(t,e,void 0,r)})}canWriteAt(t){return!(t?.sha256&&this.cos.isSupported())}openWriter(t,e,n){if(!this.canWriteAt(n))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(t,e)}getSize(t,e){return u(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let n=yield this.cos.getSize(e.sha256);if(n!==-1)return n}return this.priv.getSize(t)})}list(){return u(this,null,function*(){return this.priv.list()})}delete(t){return u(this,null,function*(){return this.priv.delete(t)})}},H="__metadata__",ee="__partial__",Pn=5,Ln=4,xe={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},On="polyfill_for_older_version";function ae(t){if(t&&t.sha256)return{sha256:t.sha256}}var Fn=class{constructor(t=[new In]){p(this,"sb");for(let e of t)if(e.isSupported()){this.sb=e;return}throw new Error("No supported storage backend found")}getNameFromURL(t){return u(this,null,function*(){return Ne(t,"")})}write(t,e,n){return u(this,null,function*(){yield this.sb.write(t,e),yield this.writeMetadata(t,n)})}download(t){return u(this,arguments,function*(e,n={}){var r,s,a,o,i,l,c,d,h,_,m,f,g,x,y,b,P,L,O,V,F;(r=n.signal)==null||r.throwIfAborted();let U=yield Ne(e,""),$=yield Tn(e,(s=n.headers)!=null?s:{},n.signal),q=$?{sha256:$}:void 0,C=0,z="",M=yield this.sb.getSize(U,q),T=(i=(o=(a=this.sb).canWriteAt)==null?void 0:o.call(a,q))!=null?i:!1;if(M!==-1){let G=yield this.readMetadata(U);if(G?.originalURL===e&&G.originalSize===M){let D=A(A({},G),(l=n.metadataAdditional)!=null?l:{});JSON.stringify(D)!==JSON.stringify(G)&&(yield this.writeMetadata(U,D));return}let N=G?null:yield this.readMetadata(`${ee}${U}`),K=Math.min((c=N?.contiguous)!=null?c:M,M);if(T&&N?.originalURL===e&&at(N.etag)&&K<N.originalSize)C=K,z=N.etag;else{let D=yield fetch(e,A(A({method:"HEAD"},n.headers?{headers:n.headers}:{}),n.signal?{signal:n.signal}:{})),B=parseInt((d=D.headers.get("content-length"))!=null?d:"0",10),re=st(D.headers.get("etag")),pe=N?.contiguous===void 0||N.contiguous===B;if(B>0&&B===M&&pe){(h=n.signal)==null||h.throwIfAborted(),yield this.writeMetadata(U,A({originalURL:e,originalSize:B,etag:re,sha256:$},(_=n.metadataAdditional)!=null?_:{}));return}(m=n.signal)==null||m.throwIfAborted(),yield this.sb.delete(U),yield this.sb.delete(`${H}${U}`)}}let W=(f=n.retries)!=null?f:Pn,I=n.progressCallback,E=0,k=0,v=0,R=C,S=C>0,Y=C,me=T,jt=rt(n.headers);for(;;){let G=!1;try{let N=yield fetch(e,A({headers:A(A({},jt),C>0||me?{Range:`bytes=${C}-`}:{})},n.signal?{signal:n.signal}:{}));if(N.status===416&&C>0){C=0,S=!1;continue}if(!N.ok||!N.body)throw new nt(`Failed to fetch ${e}: HTTP ${N.status}`);let K=(g=N.headers.get("etag"))!=null?g:"",D=Ae(N);if(C>0){if(!(N.status===206&&K===z&&D?.start===C)&&(C=0,S=!1,N.status===206)){yield N.body.cancel();continue}}else if(N.status===206&&!D){if(yield N.body.cancel(),!me)throw new Error(`A partial response that cannot be checked: ${e}`);me=!1;continue}else if(N.status===206&&D&&D.start!==0)throw yield N.body.cancel(),new Error(`Wrong range from the server: ${e}`);z=K,E=N.status===206?(x=D?.total)!=null?x:0:parseInt((y=N.headers.get("content-length"))!=null?y:"0",10),S=T&&at(z)&&E>0,S&&C===0&&(yield this.sb.delete(U),yield this.writeMetadata(`${ee}${U}`,{originalURL:e,originalSize:E,etag:z})),k=C;let B=(b=n.connections)!=null?b:Ln;if(S&&N.status===206&&B>1&&E-C>=xe.partsMinSize&&this.sb.openWriter){let Q=0;if(yield this.downloadParts({url:e,fileKey:U,hint:q,response:N,offset:C,total:E,etag:z,connections:B,options:n,onBytes:X=>{k+=X;let Z=Date.now();I&&Z-Q>100&&(Q=Z,I({loaded:k,total:E}))},onPrefix:X=>Y=X}),I?.({loaded:k,total:E}),k<E)throw new Error(`Incomplete download: ${k} of ${E} bytes`);break}let re=0,pe=new TransformStream({transform(Q,X){if(k+=Q.byteLength,I){let Z=Date.now();Z-re>100&&(re=Z,I({loaded:k,total:E}))}X.enqueue(Q)},flush(){I?.({loaded:k,total:E||k})}});if((P=n.signal)==null||P.throwIfAborted(),G=!0,yield this.sb.write(U,N.body.pipeThrough(pe),q,C),E>0&&k<E)throw new Error(`Incomplete download: ${k} of ${E} bytes`);break}catch(N){if(N instanceof nt||((L=n.signal)==null?void 0:L.aborted)||N?.name==="QuotaExceededError"||N?.name==="NoModificationAllowedError")throw N;let D=S?yield this.sb.getSize(U,q):0,B=Math.min(D,G?k:Y);if(Y=B,B>R?(v=0,R=B):v++,W===0||v>W)throw N;C=Math.max(B,0),v>0&&(yield hn(1e3*Bt(2,v-1)),(O=n.signal)==null||O.throwIfAborted())}}let We=A({originalURL:e,originalSize:E||k,etag:st(z)},(V=n.metadataAdditional)!=null?V:{});$&&(We.sha256=$),(F=n.signal)==null||F.throwIfAborted(),yield this.writeMetadata(U,We),yield this.sb.delete(`${H}${ee}${U}`)})}downloadParts(t){return u(this,null,function*(){var e,n,r,s;let{url:a,fileKey:o,offset:i,total:l,etag:c}=t,d=xe.partSize,h=Math.ceil((l-i)/d),_=M=>[i+M*d,Math.min(l,i+(M+1)*d)],m=Promise.resolve(),f=M=>m=m.then(()=>this.writeMetadata(`${ee}${o}`,{originalURL:a,originalSize:l,etag:c,contiguous:M}));yield f(i),t.onPrefix(i);let g=yield this.sb.openWriter(o,i,t.hint),x=new AbortController,y=()=>x.abort();(e=t.options.signal)==null||e.addEventListener("abort",y);let b=new Array(h).fill(!1),P=0,L=i,O=M=>u(this,null,function*(){for(b[M]=!0;P<h&&b[P];)P++;let T=Math.min(l,i+P*d);t.onPrefix(T),T-L>=xe.savePrefixEvery&&(L=T,yield f(T))}),V=(M,T,W)=>u(this,null,function*(){let I=M.getReader(),E=()=>I.cancel().catch(()=>{});x.signal.addEventListener("abort",E);let k=T;try{for(;k<W;){let{done:v,value:R}=yield I.read();if(v&&x.signal.aborted)throw new DOMException("Aborted","AbortError");if(v)throw new Error(`Incomplete part: ${k} of ${W} bytes`);let S=Math.min(R.byteLength,W-k);yield g.write(k,R.subarray(0,S)),k+=S,t.onBytes(S)}}finally{x.signal.removeEventListener("abort",E),I.cancel().catch(()=>{})}}),F=1,U=()=>u(this,null,function*(){for(var M,T,W,I;F<h;){let E=F++,[k,v]=_(E),R=yield fetch(a,{headers:j(A({},rt(t.options.headers)),{Range:`bytes=${k}-${v-1}`}),signal:x.signal});if(R.status!==206||!R.body||((M=R.headers.get("etag"))!=null?M:"")!==c||((T=Ae(R))==null?void 0:T.start)!==k||((W=Ae(R))==null?void 0:W.total)!==l)throw(I=R.body)==null||I.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${a}`);yield V(R.body,k,v),yield O(E)}}),q=[u(this,null,function*(){yield V(t.response.body,..._(0)),yield O(0),yield U()}),...Array.from({length:t.connections-1},U)].map(M=>M.catch(T=>{throw x.abort(),T})),C=yield Promise.allSettled(q);(n=t.options.signal)==null||n.removeEventListener("abort",y),yield g.close();let z=C.flatMap(M=>M.status==="rejected"?[M.reason]:[]);if(z.length>0)throw(r=t.options.signal)!=null&&r.aborted?t.options.signal.reason:(s=z.find(M=>M?.name!=="AbortError"))!=null?s:z[0]})}open(t){return u(this,null,function*(){let e=ae(yield this.getMetadata(t)),n=yield this.sb.read(t,e);if(n)return n;let r=yield Ne(t,""),s=ae(yield this.getMetadata(r));return this.sb.read(r,s)})}getSize(t){return u(this,null,function*(){let e=ae(yield this.getMetadata(t));return this.sb.getSize(t,e)})}getMetadata(t){return u(this,null,function*(){let e=yield this.readMetadata(t);if(e)return e;let n=yield this.sb.getSize(t);return n>0?{etag:On,originalSize:n,originalURL:""}:null})}readMetadata(t){return u(this,null,function*(){let e=yield this.sb.read(`${H}${t}`);if(!e)return null;try{return yield new Response(e).json()}catch{return null}})}list(){return u(this,null,function*(){let t=yield this.sb.list(),e={};for(let{key:r}of t)if(r.startsWith(H)){let s=yield this.sb.read(r);if(s){let a=yield new Response(s).json().catch(()=>null);e[r.slice(H.length)]=a}}let n=[];for(let{key:r,size:s}of t)r.startsWith(H)||n.push({name:r,size:s,metadata:e[r]||{originalSize:s,originalURL:"",etag:""}});for(let[r,s]of Object.entries(e)){let a=ae(s);if(!a||n.some(i=>i.name===r))continue;let o=yield this.sb.getSize(r,a);o!==-1&&n.push({name:r,size:o,metadata:s})}return n})}clear(){return u(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(t){return u(this,null,function*(){let e=yield this.getNameFromURL(t);yield this.deleteMany(n=>n.name===t||n.name===e)})}deleteMany(t){return u(this,null,function*(){let e=yield this.list();for(let n of e)t(n)&&(yield this.sb.delete(n.name),yield this.sb.delete(`${H}${n.name}`),yield this.sb.delete(`${H}${ee}${n.name}`))})}writeMetadata(t,e){return u(this,null,function*(){let n=new Blob([JSON.stringify(e)],{type:"text/plain"});yield this.sb.write(`${H}${t}`,n.stream())})}},Mt=Fn,nt=class extends Error{};function rt(t){return Object.fromEntries(Object.entries(t??{}).filter(([e])=>e.toLowerCase()!=="range"))}function st(t){return(t||"").replace(/[^A-Za-z0-9]/g,"")}function at(t){return!!t&&!t.startsWith("W/")}function Ae(t){var e;let n=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((e=t.headers.get("content-range"))!=null?e:"");return n?{start:parseInt(n[1],10),total:n[2]==="*"?0:parseInt(n[2],10)}:null}function Ne(t,e){return u(this,null,function*(){let n=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(t)),s=Array.from(new Uint8Array(n)).map(a=>a.toString(16).padStart(2,"0")).join("");return`${e}${s}_${t.split("/").pop()}`})}var Dn=3;var Ce=class{constructor(t,e,n,r,s={}){p(this,"modelManager"),p(this,"url"),p(this,"mmprojUrl"),p(this,"draftUrl"),p(this,"loraUrls"),p(this,"size"),p(this,"files");var a;this.modelManager=t,this.url=e,this.mmprojUrl=n,this.draftUrl=s.draftUrl,this.loraUrls=(a=s.loraUrls)!=null?a:[],r?(this.files=this.getAllFiles(r),this.size=_e(this.files.map(o=>o.metadata.originalSize))):(this.files=[],this.size=0)}open(){return u(this,null,function*(){if(this.size===-1)throw new w("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let t=[];for(let e of this.files){let n=yield this.modelManager.cacheManager.open(e.name);if(!n)throw new Error(`Failed to open file ${e.name}; Hint: the model may be invalid, please refresh it`);t.push(n)}return t})}validate(){let t=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==t)return"invalid";for(let e of this.files)if(!e.metadata||e.metadata.originalSize!==e.size)return"invalid";return"valid"}refresh(){return u(this,arguments,function*(t={}){var e;let n=this.getAllUrls(),r=n.map((c,d)=>({url:c,index:d}));this.modelManager.logger.debug("Downloading model files:",n);let s=(e=this.modelManager.params.parallelDownloads)!=null?e:Dn,a=yield this.getTotalDownloadSize(n,t),o=[],i=()=>u(this,null,function*(){for(;r.length>0;){let c=r.shift();if(!c)break;yield this.modelManager.cacheManager.download(c.url,j(A({},t),{metadataAdditional:{originalURL:c.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:d})=>{var h;o[c.index]=d,(h=t.progressCallback)==null||h.call(t,{loaded:_e(o),total:a})}}))}}),l=[];for(let c=0;c<s;c++)l.push(i()),o.push(0);if(yield Promise.all(l),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==n.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((c,d)=>c+d.metadata.originalSize,0)})}remove(){return u(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(t=>!!this.files.find(e=>e.name===t.name)),this.size=-1})}getAllUrls(){let t=[...Rt.parseModelUrl(this.url)];return this.mmprojUrl&&t.push(this.mmprojUrl),this.draftUrl&&t.push(this.draftUrl),t.push(...this.loraUrls),[...new Set(t)]}getAllFiles(t){let e=[];for(let n of this.getAllUrls()){let r=t.find(s=>s.metadata.originalURL===n);r&&e.push(r)}return e}getTotalDownloadSize(t){return u(this,arguments,function*(e,n={}){var r;(r=n.signal)==null||r.throwIfAborted();let a=(yield Promise.all(e.map(o=>fetch(o,A(A({method:"HEAD"},n.headers?{headers:n.headers}:{}),n.signal?{signal:n.signal}:{}))))).map(o=>Number(o.headers.get("content-length")||"0"));return _e(a)})}},Rt=class St{constructor(e={}){p(this,"cacheManager"),p(this,"params"),p(this,"logger"),this.cacheManager=e.cacheManager||new Mt,this.params=e,this.logger=e.logger||console}static parseModelUrl(e){var n;if(Array.isArray(e))return e;let r=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,s=e.match(/\.gguf(\?.*)?$/),a=(n=s?.[1])!=null?n:"",o=e.match(r);if(!o)return[e];let i=e.replace(r,""),l=o[2];return Array.from({length:Number(l)},(d,h)=>(h+1).toString().padStart(5,"0")).map(d=>`${i}-${d}-of-${l}.gguf${a}`)}getModels(){return u(this,arguments,function*(e={}){var n;let r=yield this.cacheManager.list(),s=[];for(let a of r){if(!a.metadata.originalURL)continue;let o=St.parseModelUrl(a.metadata.originalURL),i=a.metadata.mmprojURL,l=o.length===1||o[0]===a.metadata.originalURL,c=a.metadata.originalURL===a.metadata.draftURL||!!((n=a.metadata.loraURLs)!=null&&n.includes(a.metadata.originalURL));l&&!c&&s.push(new Ce(this,a.metadata.originalURL,i,r,{draftUrl:a.metadata.draftURL,loraUrls:a.metadata.loraURLs}))}return e.includeInvalid||(s=s.filter(a=>a.validate()==="valid")),s})}downloadModel(e){return u(this,arguments,function*(n,r={}){let s=ue(n)?{url:n}:n;if(!yn(s.url))throw new w(`Invalid model URL: ${s.url}; URL must ends with ".gguf"`,"download_error");let a=new Ce(this,s.url,s.mmprojUrl,void 0,{draftUrl:s.draftUrl,loraUrls:s.loraUrls});return a.validate()!=="valid"&&(yield a.refresh(r)),a})}getModelOrDownload(e){return u(this,arguments,function*(n,r={}){var s;let a=yield this.getModels(),o=(l,c)=>l.length===c.length&&l.every((d,h)=>d===c[h]),i=a.find(l=>{var c;return l.url===n.url&&l.mmprojUrl===n.mmprojUrl&&l.draftUrl===n.draftUrl&&o(l.loraUrls,(c=n.loraUrls)!=null?c:[])});return i?((s=r.progressCallback)==null||s.call(r,{loaded:i.size,total:i.size}),i):this.downloadModel(n,r)})}clear(){return u(this,null,function*(){yield this.cacheManager.clear()})}};var ot={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.1.0/wasm/wllama.wasm"},er=j(A({},console),{debug:()=>{}}),w=class extends Error{constructor(t,e="unknown_error"){super(t),p(this,"type"),this.type=e}},oe=class extends Error{constructor(){super("Operation aborted"),p(this,"name","AbortError")}},it=class extends Error{constructor(t,e){super(t),p(this,"name","RuntimeError"),p(this,"stack"),this.stack=e}},jn=t=>{let e=new Int16Array(t.length);for(let s=0;s<t.length;s++)e[s]=Math.max(-1,Math.min(1,t[s]))*32767;let n=new Uint8Array(e.buffer),r="";for(let s=0;s<n.length;s+=32768)r+=String.fromCharCode(...n.subarray(s,s+32768));return btoa(r)};var qn=8,zn=20,Wn=class{constructor(t,e){this.proxy=t,this.reqId=e,p(this,"closed",!1),p(this,"pending",[]),p(this,"wakeUp",()=>{}),p(this,"sent",!1)}send(t){return u(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(t)})).success)throw new w("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(t){return u(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:jn(t)})})}events(){return Te(this,null,function*(){let t=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let e=yield new J(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));e.has_more||(this.closed=!0),this.sent&&(this.sent=!1,t=0),e.data_json?(t=0,this.pending.push(...JSON.parse(e.data_json))):++t>qn&&(yield new J(new Promise(n=>{let r=setTimeout(n,zn);this.wakeUp=()=>{clearTimeout(r),n()}})))}})}close(){return u(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},Ie=class ie{constructor(e,n={}){p(this,"cacheManager"),p(this,"modelManager"),p(this,"compat",null),p(this,"proxy",null),p(this,"rpcWorkers",[]),p(this,"exitCount",0),p(this,"config"),p(this,"pathConfig"),p(this,"useMultiThread",!1),p(this,"nbThreads",1),p(this,"useEmbeddings",!1),p(this,"useRerank",!1),p(this,"loadedContextInfo",null),p(this,"seed"),p(this,"bosToken",-1),p(this,"eosToken",-1),p(this,"eotToken",-1),p(this,"eogTokens",new Set),p(this,"addBosToken",!1),p(this,"addEosToken",!1),p(this,"mediaMarker"),p(this,"chatTemplate"),p(this,"metadata"),p(this,"hasEncoder",!1),p(this,"decoderStartToken",-1),p(this,"chatTemplateKwargs",{});var r,s,a;if(_n(),!e)throw new w("AssetsPathConfig is required");this.pathConfig=e,this.config=n,this.cacheManager=(r=n.cacheManager)!=null?r:new Mt,this.modelManager=(a=n.modelManager)!=null?a:new Rt({cacheManager:this.cacheManager,logger:(s=n.logger)!=null?s:console,parallelDownloads:n.parallelDownloads,allowOffline:n.allowOffline}),this.setCompat("default")}logger(){var e;return(e=this.config.logger)!=null?e:console}checkModelLoaded(){if(!this.isModelLoaded())throw new w("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return we}setCompat(e,n){this.compat=e==="default"?ot:e}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(e){return e===this.eosToken||e===this.eotToken||this.eogTokens.has(e)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var e;return this.checkModelLoaded(),(e=this.chatTemplate)!=null?e:null}isSupportWebGPU(){return Ke()}loadModelFromUrl(e){return u(this,arguments,function*(n,r={}){var s;let a=ue(n)?{url:n}:n,i=((s=r.useCache)!=null?s:!0)?yield this.modelManager.getModelOrDownload(a,r):yield this.modelManager.downloadModel(a,r);return yield this.loadModel(i,r)})}loadModelFromHF(e){return u(this,arguments,function*(n,r={}){let s=yield Cn(n);return yield this.loadModelFromUrl(s,r)})}loadModel(e){return u(this,arguments,function*(n,r={}){var s,a,o,i,l,c,d,h,_,m,f,g,x;let y;if(n instanceof Ce){let v=n;y=yield v.open();let R=v.draftUrl?v.files.findIndex(S=>S.metadata.originalURL===v.draftUrl):-1;if(R>=0){let[S]=y.splice(R,1);r=j(A({},r),{spec_draft_model:(s=r.spec_draft_model)!=null?s:S})}}else y=[...n];if(y.some(v=>v.size===0))throw new w("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new w('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new w("Module is already initialized","load_error");let b=yield Ye(),P=Math.floor((navigator.hardwareConcurrency||1)/2),L=(a=r.n_threads)!=null?a:P;this.nbThreads=L,this.useMultiThread=b&&L>1;let O=((o=r.lora_adapters)!=null?o:[]).map(v=>A({},v)),V=O.flatMap(v=>v.blob?[v.blob]:[]),F;try{F=yield fn(y,r.spec_draft_model instanceof Blob?r.spec_draft_model:void 0,V)}catch(v){throw new w(v.message,"load_error")}let U=0,$=[...O.map(v=>{var R;let S=v.blob?`/models/${F.loras[U++].name}`:v.path;if(!S)throw new w("A LoRA adapter needs a path or a blob","load_error");return{path:S,scale:(R=v.scale)!=null?R:1}}),...F.loras.slice(V.length).map(v=>({path:`/models/${v.name}`,scale:1}))],q=this.getWorkerResources();r.n_gpu_layers===0?q.noWebGPU=!0:ge()&&Ke()&&(q.compat||ce())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let C=this.pickRpcWorkers(r,q),z=r.rpc_workers===void 0?this.autoRpcMemMax(F.llm,q):void 0;this.proxy=new be(q,this.useMultiThread?L:0,(i=this.config.suppressNativeLog)!=null?i:!1,this.logger());let M=(l=r.log_level)!=null?l:2;this.config.suppressNativeLog&&(M=9999);let T=this.proxy,W=[],I=()=>u(this,null,function*(){if(this.proxy===T)yield this.exit();else{yield T.wllamaExit();for(let v of W)yield v.wllamaExit()}}),E;try{let v=yield this.startRpcWorkers(C,q,W);yield T.moduleInit(F.all,v),this.logger().debug("Calling wllamaStart...");let R=yield T.wllamaStart();if(!R.success)throw new w(`Error while calling start function, result = ${R}`);if(yield this.checkWasmVersion(R.version),this.logger().debug("Loading model..."),E=yield T.wllamaAction("load",{_name:"load_req",log_level:M,use_mmap:!1,use_mlock:!1,n_gpu_layers:(c=r.n_gpu_layers)!=null?c:99999,token_embd_on_gpu:(d=r.token_embd_on_gpu)!=null?d:!0,moe_cpu:r.moe_cpu,moe_disk:r.moe_disk,moe_cache_mib:r.moe_cache_mib,rpc_mem_max:z,n_ctx:(h=r.n_ctx)!=null?h:1024,n_threads:this.useMultiThread?L:1,n_ctx_auto:!1,mmproj_path:F.mmproj?`/models/${bt}`:void 0,model_paths:F.llm.map(S=>`models/${S.name}`),embeddings:r.embeddings,offload_kqv:r.offload_kqv,n_batch:r.n_batch,n_ubatch:r.n_ubatch,n_ctx_checkpoints:r.n_ctx_checkpoints,checkpoint_min_step:r.checkpoint_min_step,pooling_type:r.pooling_type,rope_scaling_type:r.rope_scaling_type,rope_freq_base:r.rope_freq_base,rope_freq_scale:r.rope_freq_scale,yarn_ext_factor:r.yarn_ext_factor,yarn_attn_factor:r.yarn_attn_factor,yarn_beta_fast:r.yarn_beta_fast,yarn_beta_slow:r.yarn_beta_slow,yarn_orig_ctx:r.yarn_orig_ctx,cache_type_k:r.cache_type_k,cache_type_v:r.cache_type_v,n_parallel:(_=r.n_parallel)!=null?_:4,kv_unified:(m=r.kv_unified)!=null?m:!0,flash_attn:r.flash_attn,swa_full:r.swa_full,chat_template:r.chat_template,jinja:r.jinja,reasoning:r.reasoning,image_min_tokens:r.image_min_tokens,image_max_tokens:r.image_max_tokens,warmup:r.warmup,no_kv_offload:r.no_kv_offload,mmproj_offload:r.mmproj_offload,cont_batching:r.cont_batching,n_keep:r.n_keep,ctx_shift:r.ctx_shift,cache_idle_slots:r.cache_idle_slots,n_cache_reuse:r.n_cache_reuse,lora_paths:$.length?$.map(S=>S.path):void 0,lora_scales:$.length?$.map(S=>{var Y;return(Y=S.scale)!=null?Y:1}):void 0,lora_init_without_apply:r.lora_init_without_apply,spec_draft_model:F.draft?`/models/${vt}`:r.spec_draft_model,spec_draft_ngl:r.spec_draft_ngl,spec_draft_n_max:r.spec_draft_n_max,spec_draft_n_min:r.spec_draft_n_min,spec_draft_p_min:r.spec_draft_p_min,spec_draft_threads:r.spec_draft_threads,spec_draft_threads_batch:r.spec_draft_threads_batch,spec_type:(g=r.spec_type)!=null?g:(f=F.draft)==null?void 0:f.spec_type,spec_ngram_simple_size_n:r.spec_ngram_simple_size_n,spec_ngram_simple_size_m:r.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:r.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:r.spec_ngram_mod_n_min,spec_ngram_mod_n_max:r.spec_ngram_mod_n_max,spec_ngram_mod_n_match:r.spec_ngram_mod_n_match,kv_overrides_keys:r.kv_overrides?Object.keys(r.kv_overrides):void 0,kv_overrides_vals:r.kv_overrides?Object.values(r.kv_overrides):void 0,reasoning_budget_tokens:r.reasoning_budget_tokens,reasoning_budget_message:r.reasoning_budget_message,reasoning_format:r.reasoning_format,skip_chat_parsing:r.skip_chat_parsing,prefill_assistant:r.prefill_assistant}),!E.success&&!E.n_rpc_workers)throw new w("Failed to load model","load_error");if(!E.success&&!this.useMultiThread)throw new w(ie.RPC_NEEDS_MULTI_THREAD,"load_error")}catch(v){throw yield I(),v}if(!E.success){this.logger().debug(`The model does not fit in one wasm instance, using ${E.n_rpc_workers} rpc workers`);let v=this.exitCount;if(yield I(),this.exitCount!==v+1)throw new w("exit() was called while the model was loading","load_error");return yield this.loadModel(y,j(A({},r),{rpc_workers:E.n_rpc_workers}))}let k=j(A({},E),{metadata:{}});for(let v=0;v<E.metadata_key.length;v++)k.metadata[E.metadata_key[v]]=E.metadata_val[v];this.seed=r.seed,this.bosToken=k.token_bos,this.eosToken=k.token_eos,this.eotToken=k.token_eot,this.useEmbeddings=!!r.embeddings,this.useRerank=r.pooling_type=="rank",this.metadata={hparams:{nVocab:k.n_vocab,nCtxTrain:k.n_ctx_train,nEmbd:k.n_embd,nLayer:k.n_layer},meta:k.metadata},this.hasEncoder=!!k.has_encoder,this.decoderStartToken=k.token_decoder_start,this.addBosToken=k.add_bos_token,this.addEosToken=k.add_eos_token,this.chatTemplate=k.metadata["tokenizer.chat_template"],this.loadedContextInfo=k,this.eogTokens=new Set(k.list_tokens_eog),this.mediaMarker=k.media_marker,this.chatTemplateKwargs=(x=r.default_template_kwargs)!=null?x:{},this.logger().debug({loadedCtxInfo:k})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new w("Loaded context info is not available");return A({},this.loadedContextInfo)}createEmbedding(e){return u(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new w("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(e.embd_normalize!==void 0&&(!Number.isInteger(e.embd_normalize)||e.embd_normalize<-1))throw new w("embd_normalize must be an integer >= -1","inference_error");let{input:n,files:r}=this.prepareEmbeddingInput(e.input),s=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(j(A({},e),{input:n})),files:r.map(a=>new Uint8Array(a))});if(!s.success)throw new w(s.message||"Model failed to start inference","inference_error");return yield this.getResponse(e,!1,s.req_id)})}createRerank(e){return u(this,null,function*(){var n,r;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new w("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let s=(n=e.top_n)!=null?n:e.documents.length,a=0,o=[];for(let i=0;i<e.documents.length;i++){let l=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:e.query,document:e.documents[i]})});if(!l.success)throw new w("Model failed to start reranking","inference_error");let{score:c,tokens_evaluated:d}=yield this.getSingleResult(l.req_id,"reranking");a+=d,o.push({index:i,score:c})}return o.sort((i,l)=>l.score-i.score),{model:(r=this.getModelMetadata().meta["general.name"])!=null?r:"",object:"list",usage:{prompt_tokens:a,total_tokens:a},results:o.slice(0,s).map(({index:i,score:l})=>({index:i,relevance_score:l}))}})}createSystemOne(e){return u(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(e)});if(!n.success)throw new w("Model failed to start systemone","inference_error");return yield this.getSingleResult(n.req_id,"systemone")})}createSpeech(e){return u(this,null,function*(){this.checkModelLoaded();let n=this.getSpeechChunks(e,this.proxy);if(e.stream)return n;try{for(var r=ut(n),s,a,o;s=!(a=yield r.next()).done;s=!1){let i=a.value;if(i.final)return{audio:i.audio,sample_rate:i.sample_rate}}}catch(i){o=[i]}finally{try{s&&(a=r.return)&&(yield a.call(r))}finally{if(o)throw o[0]}}throw new w("No speech result received","inference_error")})}createTranscription(e){return u(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new w("Audio input is not supported by the loaded model","inference_error");if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(j(A({},e),{stream:!1}))})}createRealtimeSession(){return u(this,arguments,function*(e={}){this.checkModelLoaded();let n=this.seed!==void 0?{seed:this.seed}:{},r=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(A(A({},n),e))});if(!r.success)throw new w(r.message||"Model failed to start realtime session","inference_error");return new Wn(this.proxy,r.req_id)})}createChatCompletion(e){return u(this,null,function*(){var n;if(Object.keys(this.chatTemplateKwargs).length>0&&(e=j(A({},e),{chat_template_kwargs:A(A({},this.chatTemplateKwargs),(n=e.chat_template_kwargs)!=null?n:{})})),e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(j(A({},e),{stream:!1}))})}createCompletion(e){return u(this,null,function*(){if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(j(A({},e),{stream:!1}))})}createCompletionImpl(e){return u(this,null,function*(){this.checkModelLoaded();let n=!!e.stream,r=!!e.messages,s=!!e.file,a={};this.seed!==void 0&&(a.seed=this.seed);let o=[];if(s){let l=e,{file:c}=l,d=Be(l,["file"]);o=[c];let h={};for(let _ of["stream","max_tokens","temperature"])d[_]!==void 0&&(h[_]=String(d[_]));e=A(A({},d),h)}if(r){let l=this.prepareMultimodalInput(e);e=l.params,o=l.files}let i=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:r,is_asr:s,data_json:JSON.stringify(A(A({},e),a)),files:o.map(l=>new Uint8Array(l))});if(!i.success)throw new w("Model failed to start inference","inference_error");return yield this.getResponse(e,n,i.req_id)})}createCompletionGenerator(e){return new Promise(n=>{let r=wn(s=>{this.createCompletionImpl(j(A({},e),{onData:a=>s(a)})).then(()=>s(void 0,!0)).catch(a=>s(void 0,!1,a))});n(r())})}supportInputModality(e){if(this.checkModelLoaded(),e==="image")return!!this.loadedContextInfo.has_image_input;if(e==="audio")return!!this.loadedContextInfo.has_audio_input;if(e==="video")return!!this.loadedContextInfo.has_video_input;throw new w("Unsupported modality: "+e,"unknown_error")}saveSlotState(e=0){return u(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:e});if(!n.success)throw new w(n.message||"Failed to save slot state","inference_error");return n.data})}restoreSlotState(e,n=0){return u(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:n,data:e});if(!r.success)throw new w(r.message||"Failed to restore slot state","inference_error");return r.n_tokens})}tokenize(e){return u(this,arguments,function*(n,r={}){var s,a,o;this.checkModelLoaded();let i=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:n,add_special:(s=r.addSpecial)!=null?s:!1,parse_special:(a=r.parseSpecial)!=null?a:!0,with_pieces:(o=r.withPieces)!=null?o:!1})});return JSON.parse(i.data_json).tokens})}detokenize(e){return u(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:e})});return JSON.parse(n.data_json).content})}exit(){return u(this,null,function*(){this.exitCount++;let e=this.proxy,n=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield e?.wllamaExit();for(let r of n)yield r.wllamaExit()})}pickRpcWorkers(e,n){if(e.rpc_workers!==void 0){let r=e.rpc_workers;if(!Number.isInteger(r)||r<0||r>Qe)throw new w(`rpc_workers must be an integer from 0 to ${Qe}`,"load_error");if(e.rpc_workers>0&&!this.useMultiThread)throw new w("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(e.rpc_workers>0&&!Re(n.compat))throw new w(ie.RPC_NEEDS_ASYNC_READ,"load_error");return e.rpc_workers}return 0}autoRpcMemMax(e,n){let r=e.reduce((s,a)=>s+a.blob.size,0);if(!(r<ye.autoMinSize)){if(!Re(n.compat)){if(r>=dt.maxFileSize)throw new w(ie.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?ye.mainMemMax:ye.singleThreadMemMax}}startRpcWorkers(e,n,r){return u(this,null,function*(){var s;if(e<=0)return;let a=16*1024*1024,o=64,i=this.useMultiThread?this.nbThreads:0,l=[];for(let d=0;d<e;d++){let h=5001+d,_=new SharedArrayBuffer(o+2*a),m=new be(j(A({},n),{noWebGPU:!0}),i,(s=this.config.suppressNativeLog)!=null?s:!1,this.logger());this.rpcWorkers.push(m),r.push(m),yield m.moduleInit([],{env:{},channels:[{port:h,sab:_,role:"server"}]}),yield m.rpcServe(h,Math.max(i,1)),l.push({port:h,sab:_,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:l.map(d=>`127.0.0.1:${d.port}`).join(",")},channels:l}})}testBackendOps(){return u(this,arguments,function*(e=[]){var n;if(!this.pathConfig.default)throw new w('"default" is missing from pathConfig',"load_error");if(!(yield Ye()))throw new w("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let r=new be(this.getWorkerResources(),0,(n=this.config.suppressNativeLog)!=null?n:!1,this.logger());try{yield r.moduleInit([]);let s=yield r.wllamaStart();if(!s.success)throw new w(`Error while calling start function, result = ${s}`);let a=yield r.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...e]});return{retcode:a.retcode,success:a.success}}finally{yield r.wllamaExit()}})}_getDebugInfo(){return u(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(e){try{return JSON.parse(e)}catch{throw this.logger().error("Failed to parse JSON:",e),new w("Failed to parse model output","inference_error")}}replaceMedia(e,n){return e.map(r=>{if(r.type==="text")return r;if(!this.mediaMarker)throw new w("Media marker is undefined","inference_error");return n.push(r.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(e){let n=e.messages,r=[],s=[];for(let a of n)Array.isArray(a.content)?r.push(j(A({},a),{content:this.replaceMedia(a.content,s)})):r.push(a);return{params:j(A({},e),{messages:r}),files:s}}prepareEmbeddingInput(e){let n=[],r=i=>typeof i=="object"&&i!==null&&"type"in i&&(i.type==="text"||i.type==="image"),s=i=>Array.isArray(i)&&i.length>0&&i.every(r),a=i=>{if(i.some(c=>c.type==="text"&&typeof c.text!="string"))throw new w('Text input must contain a string in "text"',"inference_error");let l=this.replaceMedia(i,n).map(c=>c.text).join("");if(l.length===0)throw new w("Input content cannot be empty","inference_error");return l},o=e;if(s(e)?o=a(e):Array.isArray(e)&&e.length>0&&e.every(s)&&(o=e.map(a)),n.length>0&&!this.supportInputModality("image"))throw new w("Image input is not supported by the loaded model","inference_error");return{input:o,files:n}}cancelRequest(e){return u(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:e})}catch(n){this.logger().warn("Failed to cancel request",e,n)}})}getSpeechChunks(e,n){return Te(this,null,function*(){let r=e,{speaker_ref:s,abortSignal:a}=r,o=Be(r,["speaker_ref","abortSignal"]);if(a?.aborted)throw new oe;if(this.proxy!==n)throw new w("The model of this speech stream is not loaded anymore","inference_error");let i=this.seed!==void 0?{seed:this.seed}:{},l=yield new J(n.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(A(A({},i),o)),files:s?[new Uint8Array(s)]:[]}));if(!l.success)throw new w(l.message||"Model failed to start speech generation","inference_error");let c=l.req_id,d=()=>u(this,null,function*(){this.proxy===n&&(yield this.cancelRequest(c))}),h=()=>{d()};a?.addEventListener("abort",h,{once:!0});let _=!1;try{for(;;){if(a?.aborted)throw new oe;let m=yield new J(n.wllamaAction("get_result",{_name:"gres_req",req_id:c}));if(a?.aborted)throw new oe;if(_=!m.has_more,m.data_json){let f=this.jsonDecode(m.data_json);if(m.is_error)throw new w(f.message||"Unknown speech error","inference_error");yield{audio:m.data_raw.slice().buffer,sample_rate:f.sample_rate,final:f.final}}if(_)return}}finally{a?.removeEventListener("abort",h),_||(yield new J(d()))}})}getSingleResult(e,n){return u(this,null,function*(){let r=!1;try{for(;;){let s=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:e}),a=s.data_json;if(a&&a.length>0){if(s.is_error){let o=this.jsonDecode(a);throw new w(o.message||`Unknown ${n} error`,"inference_error")}return r=!0,this.jsonDecode(a)}if(!s.has_more){r=!0;break}}throw new w(`No ${n} result received`,"inference_error")}finally{r||(yield this.cancelRequest(e))}})}getResponse(e,n,r){return u(this,null,function*(){var s,a;let o=null,i=!1;try{for(;;){if((s=e.abortSignal)!=null&&s.aborted)throw new oe;let l=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:r}),c=l.data_json;if(!c||c.length===0){if(l.has_more)continue;i=!0;break}if(c=="null")continue;let d=this.jsonDecode(c);if(o=d,l.is_error)throw this.logger().error("Model returned an error:",d),new w(d.message||"Unknown inference error","inference_error");if(n){Array.isArray(d)||(d=[d]);for(let h of d)(a=e.onData)==null||a.call(e,h),o=h}if(!l.has_more){i=!0;break}}}finally{i||(yield this.cancelRequest(r))}return o})}checkWasmVersion(e){return u(this,null,function*(){let n=s=>s?.split("-").pop();if(n(e)===n(we))return;let r=`wasm file version (${e??"unknown"}) does not match the expected version (${we})`;if(this.config.skipVersionCheck){this.logger().warn(r);return}throw yield this.exit(),new w(`${r}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let e={wasmPath:He(this.pathConfig.default),compat:!1};return(ge()?!kt():bn())&&(this.compat?(this.compat.wasm===ot.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),e.wasmPath=He(this.compat.wasm),e.jsPath=this.compat.worker,e.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),ge()&&!ce()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),e}};p(Ie,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");p(Ie,"RPC_NEEDS_MULTI_THREAD","The model does not fit in one wasm instance (4GB): the single-thread build does not support more than that. Bigger models need multi-thread (see the Cross-Origin headers in README, and n_threads > 1)");var Bn=Ie;var $n=t=>t/2**32|0,Gn=t=>t>>>0;function Ct(t,e,n,r){let s=$n(n),a=Gn(n);t.setUint32(e,r?a:s,r),t.setUint32(e+4,r?s:a,r)}function Tt(t){return t instanceof Uint8Array||ArrayBuffer.isView(t)&&t.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in t&&t.BYTES_PER_ELEMENT===1}var de=t=>t?`"${t}" `:"";function ne(t,e=""){if(typeof t!="number")throw new TypeError(de(e)+"expected number, got "+typeof t);if(!Number.isSafeInteger(t)||t<0)throw new RangeError(de(e)+"expected integer >= 0, got "+t);return t}function Ut(t,e=""){if(typeof t!="boolean")throw new TypeError(de(e)+"expected boolean, got type="+typeof t);return t}function Pe(t,e,n=""){if(Tt(t)&&(e===void 0||t.length===e))return t;e!==void 0&&ne(e,"length");let r=Tt(t),s=e!==void 0?` of length ${e}`:"",a=r?`length=${t.length}`:`type=${typeof t}`,o=de(n)+"expected Uint8Array"+s+", got "+a;throw r?new RangeError(o):new TypeError(o)}function Le(t,e=!0){if(e!==!0&&e!==!1)throw new TypeError('"checkFinished" expected boolean, got type='+typeof e);if(t.destroyed)throw new Error("hash was destroyed");if(e&&t.finished)throw new Error("digest() was already called")}function It(t,e){Pe(t,void 0,"output");let n=e.outputLen;if(!(t.length>=n))throw new RangeError('"output" expected length >= '+n)}function Oe(t){return new DataView(t.buffer,t.byteOffset,t.byteLength)}function Pt(t,e,n,r=!1){let s=Uint8Array.prototype,a=Object.getPrototypeOf,o=ArrayBuffer.isView,i=Object.prototype.hasOwnProperty,l=Object.getOwnPropertyDescriptor(a(s),Symbol.toStringTag).get;return Object.freeze(Object.assign((d,h)=>r&&h!==void 0||!o(d)||a(d)!==s||l.call(d)!=="Uint8Array"||i.call(d,"length")||i.call(d,"buffer")||i.call(d,"byteOffset")||i.call(d,"byteLength")||d.length>e?t(d,h):n(d,d.length),t))}function Hn(t,e,n){let r=e(void 0);return t.outputLen=r.outputLen,t.blockLen=r.blockLen,t.canXOF=r.canXOF,t.create=s=>e(s),n&&Object.assign(t,n),Object.freeze(t)}function Lt(t,e){return Hn((r,s)=>{let a=t(s);try{return a.update(r).digest()}catch(o){throw a.destroy(),o}},t,e)}var Ot=t=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,t])});var he=class{blockLen;outputLen;canXOF=!1;padOffset;isLE;buffer;view;finished=!1;length=0;pos=0;destroyed=!1;constructor(e,n,r,s){ne(e,"blockLen"),ne(n,"outputLen"),ne(r,"padOffset"),Ut(s,"isLE"),this.blockLen=e,this.outputLen=n,this.padOffset=r,this.isLE=s,this.buffer=new Uint8Array(e),this.view=Oe(this.buffer)}update(e){Le(this),Pe(e);let{view:n,buffer:r,blockLen:s}=this,a=e.length,o=!1;for(let i=0;i<a;){let l=Math.min(s-this.pos,a-i);if(l===s){if(a-i<2*s&&e.byteLength-i>=s){r.set(a===s?e:e.subarray(i,i+s)),this.process(n,0),r.fill(0),i+=s,o=!0;continue}let c=Oe(e);for(;s<=a-i;i+=s)this.process(c,i);o=!0;continue}r.set(i===0&&l===a?e:e.subarray(i,i+l),this.pos),this.pos+=l,i+=l,this.pos===s&&(this.process(n,0),this.pos=0,o=!0)}return this.length+=e.length,o&&this.roundClean(),this}digestInto(e){Le(this),It(e,this),this.finished=!0;let{buffer:n,view:r,blockLen:s,isLE:a}=this,{pos:o}=this;n[o++]=128,n.fill(0,o),this.padOffset>s-o&&(this.process(r,0),n.fill(0)),Ct(r,s-8,this.length*8,a),this.process(r,0),this.roundClean();let i=this.outputLen,l=i/4,c=this.get();if(i%4||l>c.length)throw new Error("invalid outputLen");for(let d=0,h=0;d<l;d++,h+=4){let _=c[d];a?(e[h]=_,e[h+1]=_>>>8,e[h+2]=_>>>16,e[h+3]=_>>>24):(e[h]=_>>>24,e[h+1]=_>>>16,e[h+2]=_>>>8,e[h+3]=_)}}digest(){let{buffer:e,outputLen:n}=this;this.digestInto(e);let r=e.slice(0,n);return this.destroy(),r}_cloneIntoMeta(e){let{buffer:n,length:r,finished:s,destroyed:a,pos:o}=this;return e.destroyed=a,e.finished=s,e.length=r,e.pos=o,o&&e.buffer.set(n),e}clone(){return this._cloneInto()}};function Fe(t,e,n){let r=0;for(let s=2,a=0;a<t.length;s++){let o=2;for(;s%o;)o++;if(o===s){let i=e(s)%1*4294967296|0;t[a++]=i,r=(r<<5)-r+i|0}}if(r!==n)throw new Error("invalid SHA2 constants");return t}var De=Fe(new Uint32Array(8),Math.sqrt,-1516613119);var Ft=Fe(new Int32Array(64),Math.cbrt,-366505483),fe=new Int32Array(new ArrayBuffer(64)),je=!1;function Vn(t,e,n){t[e]=n>>>24,t[e+1]=n>>>16,t[e+2]=n>>>8,t[e+3]=n}var Jn=new Int32Array(8);function Dt(t,e){let n=t[0],r=t[1],s=t[2],a=t[3],o=t[4],i=t[5],l=t[6],c=t[7],d=0,h=0;for(let _=0;_<64;_+=2){let m=_&15,f=e[m];if(_>=16){let y=e[m+1&15],b=e[m+14&15];f=(f+((y>>>7|y<<25)^(y>>>18|y<<14)^y>>>3)|0)+(e[m+9&15]+((b>>>17|b<<15)^(b>>>19|b<<13)^b>>>10)|0)|0,e[m]=f}d=((c+Ft[_]|0)+f|0)+(l^o&(i^l))|0,d=d+((o>>>6|o<<26)^(o>>>11|o<<21)^(o>>>25|o<<7))|0,h=((n>>>2|n<<30)^(n>>>13|n<<19)^(n>>>22|n<<10))+(n&r^s&(n^r))|0,c=l,l=i,i=o,o=a+d|0,a=s,s=r,r=n,n=d+h|0;let g=_+1&15,x=e[g];if(_>=16){let y=e[g+1&15],b=e[g+14&15];x=(x+((y>>>7|y<<25)^(y>>>18|y<<14)^y>>>3)|0)+(e[g+9&15]+((b>>>17|b<<15)^(b>>>19|b<<13)^b>>>10)|0)|0,e[g]=x}d=((c+Ft[_+1]|0)+x|0)+(l^o&(i^l))|0,d=d+((o>>>6|o<<26)^(o>>>11|o<<21)^(o>>>25|o<<7))|0,h=((n>>>2|n<<30)^(n>>>13|n<<19)^(n>>>22|n<<10))+(n&r^s&(n^r))|0,c=l,l=i,i=o,o=a+d|0,a=s,s=r,r=n,n=d+h|0}t[0]=n+t[0]|0,t[1]=r+t[1]|0,t[2]=s+t[2]|0,t[3]=a+t[3]|0,t[4]=o+t[4]|0,t[5]=i+t[5]|0,t[6]=l+t[6]|0,t[7]=c+t[7]|0}function Yn(t,e,n,r,s,a){a.set(n);for(let i=0;;i+=64){let l=Math.min(64,Math.max(0,e-i)),c=0;for(;c+4<=l;c+=4){let m=i+c;s[c>>>2]=t[m]<<24|t[m+1]<<16|t[m+2]<<8|t[m+3]}for(let m=c>>>2;m<16;m++)s[m]=0;let d=0,h=24;for(;c<l;c++,h-=8)d|=t[i+c]<<h;e>=i&&l<64&&(s[c>>>2]=d|128<<h);let _=e-i<56;if(_&&(s[15]=e*8),Dt(a,s),_)break}let o=new Uint8Array(r);for(let i=0;i<r;i+=4)Vn(o,i,a[i>>>2]);return o}function Kn(t,e,n,r){let s=!je,a=s?fe:new Int32Array(16),o=s?Jn:new Int32Array(8);s&&(je=!0);try{return Yn(t,e,n,r,a,o)}finally{for(let i=0;i<16;i++)a[i]=0;for(let i=0;i<8;i++)o[i]=0;s&&(je=!1)}}function Qn(t,e){let n=t.outputLen;return Pt(t,119,(r,s)=>Kn(r,s,e,n))}var qe=class extends he{S;constructor(e,n){super(64,e,8,!1);let r=new Int32Array(8);r.set(n),this.S=r}get(){return this.S}_cloneInto(e){return(e||=new this.constructor).S.set(this.S),this._cloneIntoMeta(e)}process(e,n){for(let r=0;r<16;r++,n+=4)fe[r]=e.getInt32(n,!1);Dt(this.S,fe)}roundClean(){for(let e=0;e<16;e++)fe[e]=0}destroy(){this.destroyed=!0,this.buffer.fill(0);for(let e=0;e<8;e++)this.S[e]=0}},ze=class extends qe{constructor(){super(32,De)}};var Xn=Qn(Lt(()=>new ze,Ot(1)),De);export{Bn as Wllama,Xn as sha256};
