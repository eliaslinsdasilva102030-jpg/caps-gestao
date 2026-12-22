"use strict";
// 1. Dados de demonstração e armazenamento LOCAL. Não inserir dados reais.
const $ = s => document.querySelector(s);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateKey = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
const today = dateKey(new Date());
const offset = n => {const d=new Date();d.setDate(d.getDate()+n);return dateKey(d)};
const fmt = d => d ? d.split("-").reverse().join("/") : "—";
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const KEY="caps-gestao-demo-v01";
const seed = () => ({
 patients:[
 {id:"P001",name:"Usuário Demo 001",medical:true,psych:false,other:false,review:offset(4),status:"Ativo"},
 {id:"P002",name:"Usuário Demo 002",medical:false,psych:true,other:false,review:offset(-4),status:"Ativo"},
 {id:"P003",name:"Usuário Demo 003",medical:true,psych:true,other:false,review:offset(15),status:"Ativo"},
 {id:"P004",name:"Usuário Demo 004",medical:false,psych:false,other:true,review:"",status:"Ativo"},
 {id:"P005",name:"Usuário Demo 005",medical:true,psych:false,other:false,review:offset(8),status:"Ativo"},
 {id:"P006",name:"Usuário Demo 006",medical:false,psych:true,other:false,review:"",status:"Aguardando"}],
 appointments:[
 {id:"a1",patient:"P001",professional:"Médico",date:today,time:"08:00",status:"Agendado"},
 {id:"a2",patient:"P002",professional:"Psicólogo",date:today,time:"09:00",status:"Agendado"},
 {id:"a3",patient:"P003",professional:"Psicólogo",date:today,time:"10:00",status:"Presente"},
 {id:"a4",patient:"P005",professional:"Médico",date:offset(1),time:"08:30",status:"Agendado"}],
 blocks:{},
 groups:[{id:"g1",name:"Psicologia",day:"Quarta-feira",time:"13:15–15:30",members:["P002","P003"]},{id:"g2",name:"Psicopedagogia",day:"Segunda-feira",time:"07:15–09:30",members:["P004"]},{id:"g3",name:"Artesanato",day:"Terça-feira",time:"13:15–15:30",members:["P001","P003","P004"]},{id:"g4",name:"Educação física",day:"Quarta-feira",time:"13:15–15:30",members:["P001","P005"]},{id:"g5",name:"Psicologia AD",day:"Sexta-feira",time:"07:15–09:30",members:[]},{id:"g6",name:"Psicopedagogia — adolescentes",day:"Quarta-feira",time:"07:15–09:30",members:[]}],
 sessions:[], referrals:[{id:"r1",patient:"P004",destination:"UBS",date:today,status:"Pendente",note:"Aguardar retorno administrativo."}],
 docs:[], minutes:[{id:"m1",date:today,title:"Reunião demonstrativa",participants:"Equipe fictícia",agenda:"Organização da agenda",decisions:"Conferir horários de grupos.",responsible:"Recepção",deadline:offset(7),status:"Pendente"}],
 flows:[{id:"f1",title:"Entrada de novo usuário",steps:"Recepção e identificação\nEncaminhar para acolhimento pela equipe\nRegistrar orientação definida pela equipe\nOrganizar agenda ou articulação com a rede"},{id:"f2",title:"Remarcação de consulta",steps:"Confirmar alteração de funcionamento\nIdentificar horários afetados\nComunicar usuários pelos canais autorizados\nPactuar nova data e registrar remarcação"},{id:"f3",title:"Controle de encaminhamentos",steps:"Receber encaminhamento autorizado\nRegistrar destino e data\nAcompanhar pendência administrativa\nRegistrar retorno da rede"}]
});
let data;try {const saved=localStorage.getItem(KEY);data=saved?JSON.parse(saved):seed()}catch{data=seed()}
let storageOK=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{storageOK=false;toast("Não foi possível salvar no navegador. Alterações apenas nesta sessão.")}}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),4200)}
function commit(message="Alteração salva."){save();render();if(storageOK)toast(message)}
const modules=[
 ["dashboard","Visão geral","▦","Gestão"],["patients","Usuários","♙","Assistência"],["agenda","Agenda inteligente","▣","Assistência"],["follow","Acompanhamento","♡","Assistência"],["review","Reavaliações","◷","Assistência"],["groups","Grupos terapêuticos","♧","Assistência"],["attendance","Frequência","✓","Assistência"],["referrals","Encaminhamentos","⇄","Administração"],["documents","Documentos","▤","Administração"],["minutes","Atas e tarefas","▧","Administração"],["flows","Fluxogramas","↳","Administração"],["reports","Relatórios","▥","Administração"],["settings","Configurações","⚙","Administração"]];
let page="dashboard", chosenDate=today, month=new Date(today+"T12:00:00"), attendanceGroup="g1", attendanceDate=today;
let selectedFilter="Todos", search="", reportStart=today.slice(0,7)+"-01",reportEnd=today;
const professionals=["Médico","Psicólogo","Psicopedagoga","Educador físico","Equipe multiprofissional","Psicólogo AD"];
const statuses=["Agendado","Presente","Falta","Falta justificada","Cancelado","Remarcar"];
const patientName=id => data.patients.find(p=>p.id===id)?.name || "Usuário não localizado";
const patientOptions=()=>data.patients.filter(p=>p.status!=="Inativo").map(p=>[p.id,p.name]);
const badge=s=>'<span class="badge '+(["Ativo","Presente","Concluído","Realizado","Finalizada","Respondido","Normal"].includes(s)?"good":["Falta","Vencida","Suspenso"].includes(s)?"bad":["Pendente","Remarcar","Aguardando","Falta justificada","Feriado","Ponto facultativo","Horário reduzido"].includes(s)?"warn":"blue")+'">'+esc(s)+'</span>';
const btn=(label,action,id="",kind="secondary mini")=>'<button class="button '+kind+'" data-action="'+esc(action)+'" data-id="'+esc(id)+'">'+esc(label)+'</button>';
const header=(title,desc,action="")=>'<div class="pagehead"><div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="actions">'+action+'</div></div>';
const panel=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const table=(headers,rows)=>'<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+ (rows.length?rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join(""):'<tr><td colspan="'+headers.length+'" class="empty">Nenhum registro encontrado.</td></tr>')+'</tbody></table></div>';
const input=(id,label,value,type="text")=>'<div><label for="'+id+'">'+esc(label)+'</label><input id="'+id+'" type="'+type+'" value="'+esc(value)+'"></div>';
const select=(id,label,options,value)=>'<div><label for="'+id+'">'+esc(label)+'</label><select id="'+id+'">'+options.map(o=>{let [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(v===value?"selected":"")+'>'+esc(l)+'</option>'}).join("")+'</select></div>';
const findReview=p=>!p.review?"Sem data":p.review<today?"Vencida":p.review===today?"Hoje":"Programada";
const category=p=>[p.medical?"Médico":null,p.psych?"Psicólogo":null,p.other?"Outros":null].filter(Boolean).join(" + ")||"Sem vínculo";
const inGroup=id=>data.groups.some(g=>g.members.includes(id));
const noService=date=>["Feriado","Ponto facultativo","Suspenso"].includes(data.blocks[date]?.kind);
const closedDay=date=>noService(date)||[0,6].includes(new Date(date+"T12:00:00").getDay())&&data.blocks[date]?.kind!=="Normal"&&data.blocks[date]?.kind!=="Horário reduzido";
const available=(date,time)=>!closedDay(date)&&(data.blocks[date]?.kind!=="Horário reduzido"||(time>=data.blocks[date].start&&time<data.blocks[date].end));
const affected=(a)=>["Agendado","Remarcar"].includes(a.status)&&!available(a.date,a.time);
const nav=()=>{let last="";$("#navigation").innerHTML=modules.map(([id,name,icon,section])=>{let heading=section!==last?'<div class="nav-label">'+section+'</div>':"";last=section;return heading+'<button class="nav-button '+(id===page?"active":"")+'" data-action="navigate" data-id="'+id+'" '+(id===page?'aria-current="page"':"")+'><span class="nav-icon">'+icon+'</span>'+name+'</button>'}).join("");$("#breadcrumb").textContent=modules.find(m=>m[0]===page)[1]};
function go(id){page=id;search="";selectedFilter="Todos";$("#sidebar").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");render();$("#main").focus()}
function stat(label,value,hint,icon,target){return '<button class="stat" data-action="navigate" data-id="'+target+'"><span class="stat-icon">'+icon+'</span><small>'+esc(label)+'</small><span class="num">'+value+'</span><span class="hint">'+esc(hint)+'</span></button>'}
function appointmentTable(list){return table(["Horário","Usuário","Profissional","Situação","Ações"],list.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(a=>[esc(fmt(a.date)+" · "+a.time),esc(patientName(a.patient)),esc(a.professional),badge(a.status),btn("Editar","appointment",a.id)]))}
function dashboard(){
 const todays=data.appointments.filter(a=>a.date===today);
 const overdue=data.patients.filter(p=>p.status==="Ativo"&&p.review&&p.review<=today);
 const pending=data.referrals.filter(r=>r.status==="Pendente");
 return header("Bom dia, Elias","Painel da recepção · "+fmt(today),btn("＋ Novo agendamento","appointment","","primary"))+
 '<div class="notice">Ambiente de demonstração. Use apenas usuários fictícios; nenhuma informação é enviada a um servidor.</div>'+
 '<div class="stats">'+stat("Usuários ativos",data.patients.filter(p=>p.status==="Ativo").length,"Ver cadastro","♙","patients")+stat("Agenda de hoje",todays.length,"Consultas registradas","▣","agenda")+stat("Reavaliações devidas",overdue.length,"Hoje ou vencidas","◷","review")+stat("Encaminhamentos pendentes",pending.length,"Acompanhar retornos","⇄","referrals")+'</div>'+
 '<div class="split"><div>'+panel("Agenda de hoje",appointmentTable(todays))+panel("Grupos terapêuticos",data.groups.map(g=>'<div class="list-row"><div><strong>'+esc(g.name)+'</strong><small>'+esc(g.day+" · "+g.time)+'</small></div>'+badge(g.members.length+" inscritos")+'</div>').join(""))+'</div><div>'+
 panel("Pendências prioritárias",overdue.map(p=>'<div class="list-row"><div>'+esc(p.name)+'<small>Reavaliação '+fmt(p.review)+'</small></div>'+badge(findReview(p))+'</div>').join("")+data.appointments.filter(a=>a.status==="Remarcar").map(a=>'<div class="list-row"><div>'+esc(patientName(a.patient))+'<small>Consulta a remarcar</small></div>'+badge("Remarcar")+'</div>').join("")+(overdue.length||data.appointments.some(a=>a.status==="Remarcar")?"":'<div class="empty">Sem pendências.</div>'))+
 panel("Atalhos",["documents","attendance","minutes","reports"].map(id=>'<div class="list-row">'+esc(modules.find(m=>m[0]===id)[1])+btn("Abrir","navigate",id)+'</div>').join(""))+'</div></div>';
}
function patients(){let list=data.patients.filter(p=>(p.name+" "+p.id).toLowerCase().includes(search.toLowerCase())&&(selectedFilter==="Todos"||p.status===selectedFilter));return header("Usuários","Cadastro administrativo fictício",btn("＋ Novo usuário","patient","","primary"))+panel("Registros",'<div class="toolbar">'+input("search","Pesquisar nome ou código",search)+select("filter","Situação",["Todos","Ativo","Aguardando","Inativo"],selectedFilter)+'</div>'+table(["Código","Usuário","Acompanhamento","Situação","Ações"],list.map(p=>[esc(p.id),esc(p.name),esc(category(p)),badge(p.status),btn("Editar","patient",p.id)])))}
function agenda(){
 let y=month.getFullYear(),m=month.getMonth();let cells=Array.from({length:new Date(y,m,1).getDay()},()=>'<div class="day blank"></div>');for(let i=1;i<=new Date(y,m+1,0).getDate();i++){let d=dateKey(new Date(y,m,i)),n=data.appointments.filter(a=>a.date===d).length,b=data.blocks[d];cells.push('<button class="day '+(closedDay(d)?"blocked ":"")+(d===chosenDate?"selected ":"")+(d===today?"today":"")+'" data-action="chooseDate" data-id="'+d+'"><strong>'+i+'</strong><small>'+esc(b?.kind||(closedDay(d)?"Fechado":n?n+" consulta(s)":""))+'</small>'+(b&&n?'<small>'+n+' consulta(s)</small>':"")+'</button>')}
 const block=data.blocks[chosenDate];const list=data.appointments.filter(a=>a.date===chosenDate);
 return header("Agenda inteligente","Organize consultas e o funcionamento da unidade.",btn("＋ Agendar","appointment","","primary"))+'<div class="split"><div class="panel"><div class="section-head"><h2>'+esc(month.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}))+'</h2><div class="actions">'+btn("‹","monthPrev")+btn("Hoje","monthToday")+btn("›","monthNext")+'</div></div><div class="calendar">'+["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d=>'<div class="weekday">'+d+'</div>').join("")+cells.join("")+'</div><p>Selecione uma data para ver consultas e configurar o funcionamento.</p></div><div>'+panel("Funcionamento · "+fmt(chosenDate),badge(block?.kind||(closedDay(chosenDate)?"Fechado":"Normal"))+'<p>'+esc(block?.kind==="Horário reduzido"?block.start+" até "+block.end: block?.note||"Dias úteis abertos por padrão; fins de semana fechados.")+'</p>'+btn("Alterar funcionamento","block",chosenDate,"primary"))+panel("Consultas a remarcar",data.appointments.filter(a=>a.status==="Remarcar").map(a=>'<div class="list-row"><div>'+esc(patientName(a.patient))+'<small>'+fmt(a.date)+' · '+esc(a.professional)+'</small></div>'+btn("Editar","appointment",a.id)+'</div>').join("")||'<div class="empty">Sem remarcações.</div>')+'</div></div>'+panel("Consultas · "+fmt(chosenDate),appointmentTable(list));
}
function follow(){let p=data.patients.filter(p=>p.status==="Ativo");const options=["Todos","Somente médico","Somente psicólogo","Médico e psicólogo","Grupo terapêutico","Outros vínculos"];p=p.filter(p=>selectedFilter==="Todos"||selectedFilter==="Somente médico"&&p.medical&&!p.psych&&!p.other&&!inGroup(p.id)||selectedFilter==="Somente psicólogo"&&p.psych&&!p.medical&&!p.other&&!inGroup(p.id)||selectedFilter==="Médico e psicólogo"&&p.medical&&p.psych||selectedFilter==="Grupo terapêutico"&&inGroup(p.id)||selectedFilter==="Outros vínculos"&&p.other);return header("Acompanhamento","Vínculos administrativos definidos pela equipe assistencial.")+panel("Usuários ativos",'<div class="toolbar">'+select("filter","Tipo de acompanhamento",options,selectedFilter)+'</div>'+table(["Usuário","Profissionais","Grupos","Reavaliação","Ações"],p.map(p=>[esc(p.name),esc(category(p)),esc(data.groups.filter(g=>g.members.includes(p.id)).map(g=>g.name).join(", ")||"—"),esc(fmt(p.review)),btn("Editar vínculo","patient",p.id)])))}
function review(){const list=data.patients.filter(p=>p.status==="Ativo"&&(selectedFilter==="Todos"||findReview(p)===selectedFilter)).sort((a,b)=>(a.review||"9999").localeCompare(b.review||"9999"));return header("Reavaliações","Controle de datas informadas pela equipe responsável.")+panel("Monitoramento",'<div class="toolbar">'+select("filter","Prazo",["Todos","Vencida","Hoje","Programada","Sem data"],selectedFilter)+'</div>'+table(["Usuário","Acompanhamento","Data prevista","Prazo","Ações"],list.map(p=>[esc(p.name),esc(category(p)),fmt(p.review),badge(findReview(p)),btn("Atualizar","patient",p.id)])))}
function groups(){return header("Grupos terapêuticos","Horários e participantes dos grupos.",btn("＋ Novo grupo","group","","primary"))+'<div class="doc-grid">'+data.groups.map(g=>'<section class="doc-item"><span class="doc-symbol">♧</span><h3>'+esc(g.name)+'</h3><p>'+esc(g.day+" · "+g.time)+'</p>'+badge(g.members.length+" participantes")+'<div class="actions">'+btn("Editar","group",g.id)+btn("Participantes","members",g.id)+btn("Chamada","openAttendance",g.id,"primary mini")+'</div></section>').join("")+'</div>'}
function attendance(){
 const g=data.groups.find(g=>g.id===attendanceGroup)||data.groups[0];
 if(!g)return header("Frequência","Controle de presença")+panel("Grupos",'<p>Cadastre um grupo primeiro.</p>');
 attendanceGroup=g.id;
 const session=data.sessions.find(s=>s.group===g.id&&s.date===attendanceDate);
 const members=session?session.members:g.members;
 const rows=members.map(id=>{const st=session?.marks[id]||"Pendente";return [esc(patientName(id)),badge(st),session?.closed?"—":'<select aria-label="Frequência de '+esc(patientName(id))+'" data-mark="'+esc(id)+'">'+["Pendente","Presente","Falta justificada"].map(x=>'<option '+(x===st?"selected":"")+'>'+x+'</option>').join("")+'</select>']});
 return header("Frequência","Chamada de grupos e acompanhamento das consultas.")+panel("Chamada de grupo",'<div class="toolbar">'+select("attendanceGroup","Grupo",data.groups.map(g=>[g.id,g.name]),g.id)+input("attendanceDate","Data",attendanceDate,"date")+'</div>'+(!session?'<div class="notice">Inicie a chamada para registrar uma lista de participantes daquela data.</div>'+btn("Iniciar chamada","startSession","","primary"): '<div class="notice">'+(session.closed?"Chamada finalizada. Pendentes foram registrados como falta.":"Chamada aberta. Pendentes ainda não são faltas.")+'</div>'+table(["Usuário","Situação","Registrar"],rows)+'<div class="actions" style="margin-top:15px">'+(session.closed?btn("Reabrir chamada","reopenSession"):btn("Finalizar chamada","closeSession","","primary"))+btn("Imprimir lista","printSession")+'</div>'))+panel("Frequência de consultas individuais",appointmentTable(data.appointments.filter(a=>a.date===attendanceDate)))+panel("Histórico de chamadas",table(["Grupo","Data","Presentes","Faltas","Situação","Ações"],data.sessions.map(s=>[esc(data.groups.find(g=>g.id===s.group)?.name||"Grupo"),fmt(s.date),String(Object.values(s.marks).filter(v=>v==="Presente").length),String(Object.values(s.marks).filter(v=>v==="Falta").length),badge(s.closed?"Finalizada":"Pendente"),btn("Abrir","session",s.id)])));
}
function referrals(){return header("Encaminhamentos","Acompanhe o destino e o retorno pela rede.",btn("＋ Registrar","referral","","primary"))+panel("Controle administrativo",'<div class="toolbar">'+select("filter","Situação",["Todos","Pendente","Enviado","Respondido","Cancelado"],selectedFilter)+'</div>'+table(["Usuário","Destino","Data","Situação","Ações"],data.referrals.filter(r=>selectedFilter==="Todos"||r.status===selectedFilter).map(r=>[esc(patientName(r.patient)),esc(r.destination),fmt(r.date),badge(r.status),btn("Editar","referral",r.id)])))}
const templates=["Declaração de comparecimento","Cartão de agendamento","Encaminhamento administrativo","Ofício institucional","Comunicado interno","Relatório administrativo"];
function documents(){return header("Documentos","Gere rascunhos administrativos para conferir e imprimir.")+'<div class="notice warn">Modelos não oficiais. Toda emissão institucional exige revisão e autorização. Nunca use dados reais nesta versão.</div><div class="doc-grid">'+templates.map(t=>'<section class="doc-item"><span class="doc-symbol">▤</span><h3>'+esc(t)+'</h3><p>Preencha os campos e revise o rascunho.</p>'+btn("Criar documento","newDoc",t,"primary mini")+'</section>').join("")+'</div><div style="height:16px"></div>'+panel("Histórico de rascunhos",table(["Título","Data","Ações"],data.docs.map(d=>[esc(d.title),fmt(d.date),btn("Editar","editDoc",d.id)+" "+btn("Imprimir / PDF","printDoc",d.id)])))}
function minutes(){return header("Atas e tarefas","Organize reuniões, decisões, responsáveis e prazos.",btn("＋ Nova ata","minute","","primary"))+panel("Registros de reunião",data.minutes.map(m=>'<div class="list-row"><div><strong>'+esc(m.title)+'</strong><small>'+fmt(m.date)+' · Responsável: '+esc(m.responsible)+' · Prazo: '+fmt(m.deadline)+'</small><small>'+esc(m.decisions)+'</small></div><div class="actions">'+badge(m.status)+btn("Editar","minute",m.id)+btn("Imprimir","printMinute",m.id)+'</div></div>').join("")||'<div class="empty">Nenhuma ata.</div>')}
function flows(){return header("Fluxogramas","Modelos de rotinas administrativas para validação local.",btn("＋ Novo fluxo","flow","","primary"))+'<div class="notice">Os fluxos são exemplos educacionais, não protocolos clínicos nem normas oficiais.</div><div class="split half">'+data.flows.map(f=>'<section class="panel"><div class="section-head"><h2>'+esc(f.title)+'</h2>'+btn("Editar","flow",f.id)+'</div>'+f.steps.split("\n").filter(s=>s.trim()).map((s,i)=>(i?'<div class="flow-arrow">↓</div>':"")+'<div class="flow-step">'+esc(s)+'</div>').join("")+'</section>').join("")+'</div>'}
function reportRows(){const a=data.appointments.filter(a=>a.date>=reportStart&&a.date<=reportEnd),s=data.sessions.filter(s=>s.closed&&s.date>=reportStart&&s.date<=reportEnd);return [...statuses.map(st=>["Consultas",st,a.filter(x=>x.status===st).length]),...["Presente","Falta","Falta justificada"].map(st=>["Grupos (encerrados)",st,s.reduce((n,x)=>n+Object.values(x.marks).filter(v=>v===st).length,0)])]}
function reports(){const rows=reportRows();return header("Relatórios","Indicadores agregados de consultas e chamadas encerradas.",btn("Imprimir / PDF","printReport","","primary"))+panel("Período",'<div class="toolbar">'+input("reportStart","De",reportStart,"date")+input("reportEnd","Até",reportEnd,"date")+'</div>'+ (reportStart>reportEnd?'<div class="notice warn">A data inicial deve ser anterior à final.</div>':table(["Tipo","Situação","Quantidade"],rows.map(r=>r.map(esc)))))+panel("Consultas por profissional",professionals.map(p=>{let n=data.appointments.filter(a=>a.professional===p&&a.date>=reportStart&&a.date<=reportEnd).length,total=Math.max(1,data.appointments.filter(a=>a.date>=reportStart&&a.date<=reportEnd).length);return '<div class="bar-line"><span>'+esc(p)+'</span><div class="track"><div class="fill" style="width:'+100*n/total+'%"></div></div><strong>'+n+'</strong></div>'}).join(""))}
function settings(){return header("Configurações","Demonstração local, sem conta de usuário nem servidor.")+panel("Armazenamento",'<p>As alterações são mantidas apenas no armazenamento local deste navegador, quando disponível. Não há sincronização, criptografia de aplicação, autenticação, auditoria ou backup automático.</p><div class="notice warn">Não insira informações reais de saúde nem arquivos institucionais. Não use este protótipo em produção.</div>'+btn("Restaurar dados fictícios","reset","","secondary danger"))}
const views={dashboard,patients,agenda,follow,review,groups,attendance,referrals,documents,minutes,flows,reports,settings};
function render(){nav();$("#main").innerHTML=views[page]();if(!storageOK)$("#main").insertAdjacentHTML("afterbegin",'<div class="notice warn">Armazenamento local indisponível; alterações temporárias.</div>')}
// 2. Formulários reutilizáveis. Os valores são tratados como texto, não como código HTML.
const field=(name,label,value="",type="text",options=[],required=true)=>({name,label,value,type,options,required});
let editorCallback;
function edit(title,fields,callback){
 $("#dialogTitle").textContent=title;
 $("#dialogFields").innerHTML=fields.map(f=>{
 let attrs='name="'+esc(f.name)+'" id="f_'+esc(f.name)+'" '+(f.required?"required":"");
 let control=f.type==="select"?'<select '+attrs+'>'+f.options.map(o=>{let [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(String(f.value)===String(v)?"selected":"")+'>'+esc(l)+'</option>'}).join("")+'</select>':
 f.type==="textarea"?'<textarea '+attrs+'>'+esc(f.value)+'</textarea>':
 f.type==="checkbox"?'<input class="checkbox" type="checkbox" name="'+esc(f.name)+'" id="f_'+esc(f.name)+'" '+(f.value?"checked":"")+'>':
 '<input '+attrs+' type="'+f.type+'" value="'+esc(f.value)+'">';
 return '<div class="field"><label for="f_'+esc(f.name)+'">'+esc(f.label)+'</label>'+control+'</div>';
 }).join("");
 editorCallback=callback;$("#dialog").showModal();
}
$("#editor").addEventListener("submit",e=>{
 e.preventDefault();let vals=Object.fromEntries(new FormData(e.target));let result=editorCallback(vals);
 if(result===false)return;$("#dialog").close();commit(typeof result==="string"?result:"Alteração salva.");
});
$("#closeDialog").onclick=$("#cancelDialog").onclick=()=>$("#dialog").close();
function put(array,record){let i=array.findIndex(r=>r.id===record.id);if(i<0)array.push(record);else array[i]=record}
function patientEditor(id){let p=data.patients.find(p=>p.id===id)||{id:uid(),name:"",medical:false,psych:false,other:false,review:"",status:"Ativo"};
 edit("Ficha administrativa fictícia",[field("name","Nome fictício",p.name),field("status","Situação",p.status,"select",["Ativo","Aguardando","Inativo"]),field("medical","Vínculo médico",p.medical,"checkbox"),field("psych","Vínculo psicológico",p.psych,"checkbox"),field("other","Outros profissionais",p.other,"checkbox"),field("review","Reavaliação indicada pela equipe",p.review,"date",[],false)],v=>{put(data.patients,{...p,...v,name:v.name.trim(),medical:!!v.medical,psych:!!v.psych,other:!!v.other});return "Ficha salva."})
}
function appointmentEditor(id){let a=data.appointments.find(a=>a.id===id)||{id:uid(),patient:patientOptions()[0]?.[0],professional:"Médico",date:page==="agenda"?chosenDate:today,time:"08:00",status:"Agendado"};
 if(!patientOptions().length){toast("Cadastre um usuário fictício primeiro.");return}
 let opts=patientOptions();if(a.patient&&!opts.some(o=>o[0]===a.patient))opts.push([a.patient,patientName(a.patient)]);
 edit("Agendamento",[field("patient","Usuário fictício",a.patient,"select",opts),field("professional","Profissional / categoria",a.professional,"select",professionals),field("date","Data",a.date,"date"),field("time","Horário",a.time,"time"),field("status","Situação",a.status,"select",statuses)],v=>{
 if(v.status==="Agendado"&&!available(v.date,v.time)){toast("Horário indisponível. Escolha outra data ou horário.");return false}
 if(v.status==="Agendado"&&data.appointments.some(x=>x.id!==a.id&&x.date===v.date&&x.time===v.time&&x.status!=="Cancelado"&&x.status!=="Remarcar"&&(x.professional===v.professional||x.patient===v.patient))){toast("Conflito de horário para esse profissional ou usuário.");return false}
 put(data.appointments,{...a,...v});chosenDate=v.date;month=new Date(v.date+"T12:00:00");return "Agenda atualizada."
 })
}
function blockEditor(date){const b=data.blocks[date]||{kind:closedDay(date)?"Suspenso":"Normal",start:"07:00",end:"13:00",note:""};
 edit("Funcionamento · "+fmt(date),[field("kind","Tipo",b.kind,"select",["Normal","Feriado","Ponto facultativo","Horário reduzido","Suspenso"]),field("start","Início (quando reduzido)",b.start,"time"),field("end","Fim (quando reduzido)",b.end,"time"),field("note","Observação",b.note,"textarea",[],false)],v=>{
 if(v.kind==="Horário reduzido"&&v.start>=v.end){toast("O fim deve ser posterior ao início.");return false}
 data.blocks[date]=v;let n=0;data.appointments.forEach(a=>{if(a.date===date&&a.status==="Agendado"&&affected(a)){a.status="Remarcar";n++}});return n?n+" consulta(s) marcadas para remarcação.":"Funcionamento atualizado."
 })
}
function groupEditor(id){let g=data.groups.find(g=>g.id===id)||{id:uid(),name:"",day:"Segunda-feira",time:"07:15–09:30",members:[]};edit("Grupo terapêutico",[field("name","Nome do grupo",g.name),field("day","Dia",g.day,"select",["Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado","Domingo"]),field("time","Horário",g.time)],v=>put(data.groups,{...g,...v}))}
function membersEditor(id){let g=data.groups.find(g=>g.id===id);edit("Participantes · "+g.name,data.patients.filter(p=>p.status==="Ativo"||g.members.includes(p.id)).map(p=>field(p.id,p.name,g.members.includes(p.id),"checkbox")),v=>{g.members=Object.keys(v);return "Participantes atualizados."})}
function referralEditor(id){let r=data.referrals.find(r=>r.id===id)||{id:uid(),patient:patientOptions()[0]?.[0],destination:"UBS",date:today,status:"Pendente",note:""};if(!patientOptions().length){toast("Cadastre um usuário primeiro.");return}let opts=patientOptions();if(r.patient&&!opts.some(o=>o[0]===r.patient))opts.push([r.patient,patientName(r.patient)]);edit("Encaminhamento administrativo",[field("patient","Usuário fictício",r.patient,"select",opts),field("destination","Destino",r.destination,"select",["UBS","Psiquiatria Ambulatorial","CEAME","Neurologia","CRAS","CAPS AD","Outro"]),field("date","Data",r.date,"date"),field("status","Situação",r.status,"select",["Pendente","Enviado","Respondido","Cancelado"]),field("note","Observação administrativa fictícia",r.note,"textarea",[],false)],v=>put(data.referrals,{...r,...v}))}
const textTemplates={
 "Declaração de comparecimento":"Para fins de demonstração, registra-se que [USUÁRIO FICTÍCIO] compareceu à unidade em [DATA E HORÁRIO].\n\nResponsável autorizado: ____________________",
 "Cartão de agendamento":"Usuário fictício: [NOME]\nData: [DATA]\nHorário: [HORÁRIO]\nProfissional: [CATEGORIA]\nLocal: CAPS de Mirassol d'Oeste (exemplo).",
 "Encaminhamento administrativo":"Usuário fictício: [NOME]\nDestino: [SERVIÇO]\nFinalidade administrativa: [INFORMAR]\nResponsável autorizado: ____________________",
 "Ofício institucional":"À [DESTINATÁRIO]\nAssunto: [ASSUNTO]\n\n[DESCREVER SOLICITAÇÃO]\n\nAtenciosamente,\n[RESPONSÁVEL AUTORIZADO]",
 "Comunicado interno":"Assunto: [ASSUNTO]\n\n[INFORMAÇÃO DE FUNCIONAMENTO OU ROTINA]\n\n[RESPONSÁVEL]",
 "Relatório administrativo":"Período: [PERÍODO]\n\n[RESUMO DE ATIVIDADES E INDICADORES FICTÍCIOS]\n\n[RESPONSÁVEL]"
};
function docEditor(type,id){const d=data.docs.find(x=>x.id===id)||{id:uid(),title:type,date:today,body:textTemplates[type]||""};edit("Rascunho de documento",[field("title","Título",d.title),field("date","Data",d.date,"date"),field("body","Texto editável (somente dados fictícios)",d.body,"textarea")],v=>put(data.docs,{...d,...v}))}
function minuteEditor(id){const m=data.minutes.find(x=>x.id===id)||{id:uid(),date:today,title:"",participants:"",agenda:"",decisions:"",responsible:"",deadline:"",status:"Pendente"};edit("Ata de reunião",[field("title","Título",m.title),field("date","Data da reunião",m.date,"date"),field("participants","Participantes fictícios",m.participants,"textarea"),field("agenda","Pauta",m.agenda,"textarea"),field("decisions","Decisões e tarefas",m.decisions,"textarea"),field("responsible","Responsável pela pendência",m.responsible),field("deadline","Prazo",m.deadline,"date",[],false),field("status","Situação",m.status,"select",["Pendente","Em andamento","Concluído"])],v=>put(data.minutes,{...m,...v}))}
function flowEditor(id){const f=data.flows.find(x=>x.id===id)||{id:uid(),title:"",steps:""};edit("Fluxograma",[field("title","Título",f.title),field("steps","Etapas — uma por linha",f.steps,"textarea")],v=>put(data.flows,{...f,...v}))}
const currentSession=()=>data.sessions.find(s=>s.group===attendanceGroup&&s.date===attendanceDate);
function print(title,body){$("#printArea").innerHTML='<div class="print-note">CAPS Gestão | Mirassol d’Oeste — MT<br>DEMONSTRAÇÃO EDUCACIONAL — NÃO OFICIAL — DADOS FICTÍCIOS</div><h1>'+esc(title)+'</h1>'+body;window.print()}
function printSession(){const s=currentSession();if(!s)return;print("Lista de frequência",'<p>'+esc(data.groups.find(g=>g.id===s.group)?.name)+' · '+fmt(s.date)+' · '+(s.closed?"Finalizada":"Em aberto")+'</p>'+table(["Usuário fictício","Situação"],s.members.map(id=>[esc(patientName(id)),esc(s.marks[id]||"Pendente")])))}
function printMinute(id){const m=data.minutes.find(m=>m.id===id);print(m.title,'<p>'+esc("Data: "+fmt(m.date)+"\nParticipantes: "+m.participants+"\n\nPauta:\n"+m.agenda+"\n\nDecisões:\n"+m.decisions+"\n\nResponsável: "+m.responsible+"\nPrazo: "+fmt(m.deadline)+"\nSituação: "+m.status)+'</p>')}
const actions={
 navigate:go,patient:patientEditor,appointment:appointmentEditor,block:blockEditor,group:groupEditor,members:membersEditor,referral:referralEditor,newDoc:t=>docEditor(t),editDoc:id=>docEditor("",id),minute:minuteEditor,flow:flowEditor,
 chooseDate:d=>{chosenDate=d;render()},
 monthPrev:()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);render()},
 monthNext:()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);render()},
 monthToday:()=>{month=new Date(today+"T12:00:00");chosenDate=today;render()},
 openAttendance:id=>{attendanceGroup=id;go("attendance")},
 startSession:()=>{const g=data.groups.find(g=>g.id===attendanceGroup);if(!attendanceDate||!g.members.length){toast("Escolha uma data e inclua participantes no grupo.");return}if(closedDay(attendanceDate)){toast("Dia fechado. Configure o funcionamento antes de iniciar.");return}if(currentSession())return;data.sessions.push({id:uid(),group:g.id,date:attendanceDate,members:[...g.members],marks:{},closed:false});commit("Chamada iniciada.")},
 closeSession:()=>{const s=currentSession();if(s&&!s.closed&&confirm("Finalizar chamada? Participantes pendentes serão registrados como falta.")){s.members.forEach(id=>{if(!s.marks[id]||s.marks[id]==="Pendente")s.marks[id]="Falta"});s.closed=true;commit("Chamada finalizada.")}},
 reopenSession:()=>{const s=currentSession();if(s){s.closed=false;s.members.forEach(id=>{if(s.marks[id]==="Falta")s.marks[id]="Pendente"});commit("Chamada reaberta.")}},
 session:id=>{const s=data.sessions.find(s=>s.id===id);attendanceGroup=s.group;attendanceDate=s.date;go("attendance")},
 printSession,printMinute,printDoc:id=>{const d=data.docs.find(d=>d.id===id);print(d.title,'<p>'+esc(fmt(d.date)+"\n\n"+d.body)+'</p>')},
 printReport:()=>{if(reportStart>reportEnd){toast("Corrija o período.");return}print("Relatório administrativo",'<p>Período: '+fmt(reportStart)+' a '+fmt(reportEnd)+'</p>'+table(["Tipo","Situação","Quantidade"],reportRows().map(r=>r.map(esc))))},
 reset:()=>{if(confirm("Restaurar os dados de exemplo? Todas as alterações deste navegador serão removidas.")){data=seed();go("dashboard");commit("Demonstração restaurada.")}}
};
// 3. Eventos: ligam os botões e controles ao código.
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b&&actions[b.dataset.action])actions[b.dataset.action](b.dataset.id)});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="filter"){selectedFilter=t.value;render()}else if(t.id==="attendanceGroup"){attendanceGroup=t.value;render()}else if(t.id==="attendanceDate"&&t.value){attendanceDate=t.value;render()}else if(t.id==="reportStart"&&t.value){reportStart=t.value;render()}else if(t.id==="reportEnd"&&t.value){reportEnd=t.value;render()}else if(t.dataset.mark){const s=currentSession();if(s&&!s.closed){s.marks[t.dataset.mark]=t.value;commit("Frequência registrada.")}}});
document.addEventListener("input",e=>{if(e.target.id==="search"){search=e.target.value;let cursor=e.target.selectionStart;render();$("#search").focus();$("#search").setSelectionRange(cursor,cursor)}});
$("#menuToggle").onclick=()=>{let open=$("#sidebar").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("#sidebar").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
save();render();
