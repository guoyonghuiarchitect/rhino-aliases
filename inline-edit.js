let inlineEditDraft=null;
function renderInlineEdit(){
 document.getElementById('deleteAliasBtn').disabled=!inlineEditDraft;
 if(!inlineEditDraft)return;
 const row=[...document.querySelectorAll('#rows tr[data-id]')].find(r=>r.dataset.id===inlineEditDraft.id);
 if(!row)return;
 row.classList.add('editing-row');row.removeAttribute('tabindex');
 row.innerHTML='<td><input name="alias" aria-label="快捷键" spellcheck="false"></td><td><div class="inline-field-pair name-command-pair"><input name="name" aria-label="名称"><input name="macro" aria-label="完整命令 / 宏" spellcheck="false"></div></td><td><input name="description" aria-label="功能说明"><div class="inline-error" role="alert"></div></td><td><div class="inline-field-pair category-time-pair"><input name="category" aria-label="分类" autocomplete="off"><input name="modifiedAt" class="modified-time" aria-label="修改时间" placeholder="YYYYMMDD" inputmode="numeric" maxlength="8"></div></td>';
 const dateInput=row.querySelector('[name=modifiedAt]');dateInput.value=inlineEditDraft.modifiedAt?displayTime(inlineEditDraft.modifiedAt):'';let manualDate=false;dateInput.oninput=()=>{manualDate=true;};
 fillCategoryInput(row.querySelector('[name=category]'));
 for(const field of ['alias','name','macro','description','category']){const input=row.querySelector('[name="'+field+'"]');const dataField=field==='category'?categoryField():field;input.value=field==='category'?categoryInputValue(inlineEditDraft):(inlineEditDraft[field]||'');input.oninput=()=>inlineEditDraft[dataField]=field==='category'?resolveCategory(input.value):input.value;input.onchange=input.oninput;}

 const cancel=()=>{inlineEditDraft=null;render();};
 const save=()=>{try{const next={...inlineEditDraft,alias:inlineEditDraft.alias.trim()};if(!next.name.trim())throw Error('名称不能为空。');if(manualDate)next.modifiedAt=dateInput.value.trim()?A.parseModifiedDate(dateInput.value.trim()):'';const updated=A.saveEntry(entries,next,{manualDate});entries=updated;inlineEditDraft=null;changed('快捷键已保存');return true;}catch(err){row.querySelector('.inline-error').textContent=err.message;return false;}};
 row.saveInline=save;row.cancelInline=cancel;
 row.onclick=e=>e.stopPropagation();
 row.onkeydown=e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();cancel();}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&!e.shiftKey){e.preventDefault();save();}};


}
edit=function(id){
 if(inlineEditDraft?.id===id)return;
 if(inlineEditDraft){const current=document.querySelector('.editing-row');if(current&&!current.saveInline())return;}
 const item=entries.find(e=>e.id===id);if(!item)return;
 inlineEditDraft={...item};render();
 const row=document.querySelector('.editing-row');row?.querySelector('input')?.focus();
};

const deletePopup=document.getElementById('deleteConfirm');
let pendingDeleteId=null;
function closeDeletePopup(){deletePopup.hidden=true;pendingDeleteId=null;}
function positionDeletePopup(){if(deletePopup.hidden)return;const button=document.getElementById('deleteAliasBtn').getBoundingClientRect();deletePopup.style.left=Math.max(8,Math.min(button.left,window.innerWidth-deletePopup.offsetWidth-8))+'px';deletePopup.style.top=Math.max(8,button.top-deletePopup.offsetHeight-10)+'px';}
document.getElementById('deleteAliasBtn').onclick=()=>{if(!inlineEditDraft)return;if(!deletePopup.hidden){closeDeletePopup();return;}pendingDeleteId=inlineEditDraft.id;deletePopup.hidden=false;positionDeletePopup();document.getElementById('cancelDelete').focus();};
document.getElementById('confirmDelete').onclick=()=>{if(!pendingDeleteId)return;const id=pendingDeleteId;closeDeletePopup();entries=entries.filter(e=>e.id!==id);inlineEditDraft=null;changed('快捷键已删除');document.getElementById('addBtn').focus();};
document.getElementById('cancelDelete').onclick=()=>{const id=inlineEditDraft?.id;closeDeletePopup();inlineEditDraft=null;render();const row=[...document.querySelectorAll('#rows tr[data-id]')].find(r=>r.dataset.id===id);row?.focus();};
deletePopup.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDeletePopup();document.getElementById('deleteAliasBtn').focus();}};
window.addEventListener('resize',positionDeletePopup);
window.addEventListener('scroll',positionDeletePopup,true);


// Commit before outside click handlers run; deletion intentionally bypasses saving.
document.addEventListener('click',event=>{
 if(!(event.target instanceof Element))return;
 if(event.target.closest('#deleteAliasBtn,#deleteConfirm'))return;
 closeDeletePopup();
 const row=document.querySelector('.editing-row')||document.getElementById('newAliasRow');
 if(!row||row.contains(event.target)||typeof row.saveInline!=='function')return;
 const targetRow=event.target.closest('#rows tr');
 if(targetRow){if(!row.saveInline()){event.preventDefault();event.stopImmediatePropagation();}}
 else if(!event.target.closest('.tablewrap')){row.cancelInline();}
},true);
