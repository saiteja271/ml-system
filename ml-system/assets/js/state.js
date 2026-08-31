window.MLState={
theme:localStorage.getItem('ml-theme')||'dark',
route:location.hash.slice(1)||'overview',
user:{name:'Alex Morgan',role:'ML Platform Admin'},
datasets:[
{id:'DS-1001',name:'Customer Churn',rows:1250000,features:48,status:'Ready',updated:'2h ago',quality:97},
{id:'DS-1002',name:'Retail Transactions',rows:8400000,features:72,status:'Ready',updated:'5h ago',quality:94},
{id:'DS-1003',name:'Fraud Signals',rows:2100000,features:61,status:'Processing',updated:'18m ago',quality:91},
{id:'DS-1004',name:'Support Tickets',rows:420000,features:36,status:'Ready',updated:'1d ago',quality:98}],
models:[
{id:'MD-201',name:'Churn-XGBoost',version:'v4.2',stage:'Production',accuracy:94.8,latency:42,owner:'Nina'},
{id:'MD-202',name:'Fraud-Transformer',version:'v2.7',stage:'Staging',accuracy:97.1,latency:81,owner:'Raj'},
{id:'MD-203',name:'Ticket-Classifier',version:'v6.1',stage:'Production',accuracy:92.4,latency:28,owner:'Maya'},
{id:'MD-204',name:'Demand-Forecaster',version:'v1.9',stage:'Archived',accuracy:88.9,latency:64,owner:'Leo'}],
experiments:[
{id:'EXP-801',name:'Churn threshold sweep',status:'Completed',metric:'F1 0.918',owner:'Nina',time:'Today 09:21'},
{id:'EXP-802',name:'Fraud transformer ablation',status:'Running',metric:'AUC 0.971',owner:'Raj',time:'Today 08:04'},
{id:'EXP-803',name:'Ticket embedding test',status:'Completed',metric:'F1 0.901',owner:'Maya',time:'Yesterday'}],
jobs:[
{id:'JOB-901',name:'fraud-training-27',status:'Running',gpu:4,progress:68,duration:'1h 42m'},
{id:'JOB-902',name:'churn-retrain-42',status:'Succeeded',gpu:2,progress:100,duration:'48m'},
{id:'JOB-903',name:'forecast-nightly',status:'Queued',gpu:1,progress:0,duration:'—'}]
};