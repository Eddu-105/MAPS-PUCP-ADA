import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export default class EvidenceReporter {
  tests=[];
  cases=[];
  onTestEnd(test,result) {
    this.tests.push({title:test.title,status:result.status,durationMs:result.duration,error:result.error?.message??null});
    for(const attachment of result.attachments) if(attachment.name==='case-result' && (attachment.body || attachment.path)) {
      const content=attachment.body ?? readFileSync(attachment.path);
      this.cases.push({...JSON.parse(content.toString('utf8')),status:result.status==='passed'?'passed':'failed'});
    }
  }
  onEnd(result) {
    const report={generatedAt:new Date().toISOString(),status:result.status,total:this.tests.length,passed:this.tests.filter(t=>t.status==='passed').length,failed:this.tests.filter(t=>t.status==='failed'||t.status==='timedOut').length,durationMs:result.duration,tests:this.tests,cases:this.cases};
    mkdirSync(fileURLToPath(new URL('../data/evidence/',import.meta.url)),{recursive:true});
    mkdirSync(fileURLToPath(new URL('../docs/evidence/',import.meta.url)),{recursive:true});
    writeFileSync(new URL('../data/evidence/browser.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
    writeFileSync(new URL('../docs/evidence/browser-results.txt',import.meta.url),`Estado: ${report.status}\nPruebas: ${report.total}; aprobadas: ${report.passed}; fallidas: ${report.failed}\n`+this.tests.map(t=>`${t.status.toUpperCase()} ${t.title} (${t.durationMs} ms)${t.error?'\n'+t.error:''}`).join('\n')+'\n');
  }
}
