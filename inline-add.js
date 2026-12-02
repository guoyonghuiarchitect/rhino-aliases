let newAliasDraft=null;
function renderNewAlias(){
 if(typeof renderInlineEdit==='function')renderInlineEdit();
 if(!newAliasDraft)return;
 document.getElementById('empty').hidden=true;
 const row=document.createElement('tr');row.id='newAliasRow';
 row.innerHTML='<td><input name="alias" class="inline-alias" aria-label="新快捷键" autocomplete="off" spellcheck="false"></td><td><div class="inline-field-pair"><input name="name" aria-label="名称" placeholder="名称"><input name="macro" class="inline-command" aria-label="完整命令 / 宏" placeholder="输入完整命令，Enter 保存" autocomplete="off" spellcheck="false"></div></td><td><input name="description" aria-label="功能说明" placeholder="功能说明"><div class="inline-error" role="alert"></div></td><td><div class="inline-field-pair category-time-pair"><input name="category" aria-label="分类" autocomplete="off"><input name="date" aria-label="修改时间" placeholder="YYYYMMDD" inputmode="numeric" maxlength="8"></div></td>';
 const fields={};for(const field of ['alias','name','macro','description','category','date'])fields[field]=row.querySelector('[name="'+field+'"]');
 fillCategoryInput(fields.category);
 for(const field of Object.keys(fields)){fields[field].value=newAliasDraft[field]||'';fields[field].oninput=()=>{newAliasDraft[field]=fields[field].value;if(['name','description','category'].includes(field))newAliasDraft.touched[field]=true;if(field==='macro'){const inferred=A.describe(newAliasDraft.macro);if(categoryMode!=='official')inferred.category=Yunshang.classify({macro:newAliasDraft.macro});for(const k of ['name','description','category'])if(!newAliasDraft.touched[k]){newAliasDraft[k]=inferred[k];fields[k].value=inferred[k];}}};fields[field].onchange=fields[field].oninput;}
 const cancel=()=>{newAliasDraft=null;render();document.getElementById('addBtn').focus();};
 const save=()=>{try{const next={id:crypto.randomUUID(),alias:fields.alias.value.trim(),macro:fields.macro.value,name:fields.name.value.trim(),description:fields.description.value,category:categoryMode==='official'?resolveCategory(fields.category.value):A.officialCategory(fields.macro.value),...(categoryMode!=='official'?{[categoryField()]:resolveCategory(fields.category.value)}:{}),modifiedAt:fields.date.value.trim()?A.parseModifiedDate(fields.date.value.trim()):''};if(!next.name)throw Error('名称不能为空。');entries=A.saveEntry(entries,next,{manualDate:true});newAliasDraft=null;changed('快捷键已保存');return true;}catch(err){row.querySelector('.inline-error').textContent=err.message;return false;}};
 row.saveInline=save;row.cancelInline=cancel;
 row.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(e.target===fields.alias&&!fields.macro.value.trim())fields.macro.focus();else save();}};
 document.getElementById('rows').append(row);
}
document.getElementById('addBtn').onclick=()=>{
 if(!newAliasDraft)newAliasDraft={alias:'NewAlias',macro:'',name:'',description:'',category:categoryMode!=='official'?'ys-unmatched':'自定义与待补充',date:displayTime(new Date().toISOString()),touched:{}};
 category='全部快捷键';document.getElementById('search').value='';render();
 const row=document.getElementById('newAliasRow');row.scrollIntoView({block:'nearest'});const input=row.querySelector('input');input.focus();input.select();
};
