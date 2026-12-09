const titles={home:'ホーム',report:'製品について聞く',status:'進捗を見る',knowledge:'製品ガイド',sources:'連携データ',settings:'設定'};
const kindHelp={product:'製品ガイドを確認して、まず答えを表示します。',setup:'使い方や設定について、確認済みの情報と追加で必要な情報を表示します。',issue:'原因を決めつけず、まず考えられることと確認する順番を表示します。',request:'現在の製品でできることを確認してから、必要なら開発相談の下書きを作ります。'};
let answerState=null;
function switchView(view){document.querySelectorAll('.nav-item,.view').forEach((el)=>el.classList.remove('active'));document.querySelector(`.nav-item[data-view="${view}"]`).classList.add('active');document.querySelector(`#${view}`).classList.add('active');document.querySelector('#page-title').textContent=titles[view];window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.nav-item').forEach((button)=>button.addEventListener('click',()=>switchView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach((button)=>button.addEventListener('click',()=>switchView(button.dataset.go)));
function escapeText(text){return text.replace(/[&<>]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
function includesAny(text, terms){return terms.some((term)=>text.toLowerCase().includes(term));}
function answerFor(kind, question){const q=question.toLowerCase();
  if(includesAny(q,['csv','レポート','report'])) return {status:'確認が必要',tone:'amber',answer:'現在のパイロットでは、確認済みの製品情報との自動検索はまだ接続していないため、「視聴レポートを CSV 形式で出力できる」とは断定できません。',possibility:'レポート機能、契約プラン、利用している製品・バージョンによって対応状況が異なる可能性があります。',source:'確認する資料：承認済みの製品ガイド、Release Note、該当する Jira / RD 回答。',next:'製品担当または #bv-product の許可されたチャンネルに、「対象製品・環境・必要な CSV 項目」を添えて確認します。'};
  if(kind==='issue') return {status:'確認が必要',tone:'amber',answer:'いまの情報だけでは、原因や影響範囲を決められません。',possibility:'設定、利用環境、コンテンツ、端末・ブラウザ、または製品側の問題が関係している可能性があります。',source:'確認する情報：発生日時、環境、対象コンテンツ、端末・ブラウザ、同じ操作で再現するか、画面やエラー。',next:'必要な情報を集めてから、Product Tech または RD に確認します。'};
  if(kind==='setup') return {status:'確認が必要',tone:'amber',answer:'このパイロットでは、個別の設定手順を確認できる製品ガイドがまだ接続されていません。',possibility:'同じ機能でも、権限・契約・環境・製品バージョンによって設定方法が異なる可能性があります。',source:'確認する資料：承認済みの製品ガイド、対象環境の手順書、管理者権限の有無。',next:'製品ガイドを検索し、見つからない場合は設定担当者に確認します。'};
  if(kind==='request') return {status:'可能性を確認中',tone:'blue',answer:'ご要望が現在の製品でできるか、または開発が必要かは、確認済みの製品情報と既存の要望を確認して判断します。',possibility:'既存機能、設定での対応、個別対応、将来の機能要望のいずれかになる可能性があります。',source:'確認する資料：製品ガイド、既存の Jira、Feature / Bug 管理表、担当チームの回答。',next:'まず製品担当に確認し、開発で追跡が必要な場合だけ Jira の下書きを作ります。'};
  return {status:'確認が必要',tone:'amber',answer:'現在は確認済みの製品情報との自動検索が未接続のため、確定した回答はまだ表示できません。',possibility:'製品機能、設定、利用環境、契約条件によって回答が変わる可能性があります。',source:'確認する資料：製品ガイド、Release Note、担当チームの確認。',next:'質問を整理し、適切な担当者へ確認します。'};
}
function renderAnswer(result){document.querySelector('#answer-output').innerHTML=`<div class="answer-status"><span class="tag ${result.tone}">${result.status}</span><span>このパイロットの回答プレビュー</span></div><section><h3>回答</h3><p>${result.answer}</p></section><section><h3>考えられること</h3><p>${result.possibility}</p></section><section><h3>根拠・確認する情報</h3><p>${result.source}</p></section><section><h3>次にすること</h3><p>${result.next}</p></section>`;}
document.querySelector('#report-kind').addEventListener('change',(event)=>{document.querySelector('#kind-help').textContent=kindHelp[event.target.value];});
document.querySelector('#make-draft').addEventListener('click',()=>{const kind=document.querySelector('#report-kind').value;const question=escapeText(document.querySelector('#report-text').value.trim()||'質問が入力されていません。');answerState={kind,question,result:answerFor(kind,question)};renderAnswer(answerState.result);document.querySelector('#answer-actions').classList.remove('hidden');document.querySelector('#answer-next-copy').textContent=answerState.result.next;document.querySelector('#followup-output').textContent='回答を確認してから、必要な下書きを選んでください。';});
function requireAnswer(){if(!answerState){switchView('report');document.querySelector('#report-text').focus();return false;}return true;}
document.querySelector('#make-customer-draft').addEventListener('click',()=>{if(!requireAnswer())return;const r=answerState.result;document.querySelector('#followup-output').textContent=`件名：お問い合わせ内容の確認について

いつもお世話になっております。
お問い合わせありがとうございます。

${r.answer}

${r.next}

確認ができ次第、改めてご案内いたします。

---
下書きです。送信前に担当者が確認します。`;});
document.querySelector('#make-slack-draft').addEventListener('click',()=>{if(!requireAnswer())return;const r=answerState.result;document.querySelector('#followup-output').textContent=`#bv-product など、許可された確認先への下書き

質問：${answerState.question}

確認したいこと：
${r.source}

現在の整理：
${r.answer}

お願い：現在の製品・対象バージョン・設定条件で対応可否をご確認ください。

---
下書きです。現在は Slack に投稿されません。`;});
document.querySelector('#make-dev-draft').addEventListener('click',()=>{if(!requireAnswer())return;const r=answerState.result;document.querySelector('#followup-output').textContent=`開発チームへの相談下書き

内容：${answerState.question}

現在の整理：${r.answer}

確認したい情報：${r.source}

次の判断：${r.next}

---
Jira にはまだ登録されません。担当者の確認後、必要な場合だけ Jira 下書きを作成します。`;});
