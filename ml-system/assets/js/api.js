window.MLApi={
delay(ms=250){return new Promise(r=>setTimeout(r,ms))},
async stats(){await this.delay();return {datasets:MLState.datasets.length,models:MLState.models.length,runs:2841,production:2}},
async predict(payload){await this.delay(450);return {prediction:Math.random()>.5?'CHURN':'RETAIN',confidence:(.72+Math.random()*.27).toFixed(3),requestId:'REQ-'+Date.now()}},
async train(config){await this.delay(350);return {id:'JOB-'+Math.floor(1000+Math.random()*9000),status:'Queued',config}},
async health(){await this.delay();return {api:'Healthy',workers:'Healthy',registry:'Healthy',featureStore:'Healthy'}}
};