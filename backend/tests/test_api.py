"""Run against a disposable local instance only. Creates test users and papers."""
import json,sys,base64,uuid,urllib.request as http,urllib.error as errors
from pathlib import Path
base='http://127.0.0.1:'+ (sys.argv[1] if len(sys.argv)>1 else '5001') + '/api/'
client=http.build_opener(http.ProxyHandler({}))
token=''
def call(path,method='GET',data=None,status=200):
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    req=http.Request(base+path,None if data is None else json.dumps(data).encode(),headers,method=method)
    try:r=client.open(req,timeout=60)
    except errors.HTTPError as e:r=e
    text=r.read().decode()
    print(method,path,r.status,flush=True)
    assert r.status==status,(path,text[:200])
    if 'event-stream' in r.headers.get('Content-Type',''):
        frames=[f.splitlines() for f in text.strip().split('\n\n')]
        assert frames[0][0]=='event: meta' and frames[-1][0]=='event: done'
        final=json.loads(frames[-1][1][6:])
        assert ''.join(json.loads(f[1][6:])['delta'] for f in frames[1:-1])==(final.get('notes') or final.get('reply'))
        return final
    try:return json.loads(text)
    except ValueError:return text
def post(path,b,status=200):return call(path,'POST',b,status)
assert call('health')['status']=='online'
call('user/profile',status=401)
assert len(call('billing/plans')['plans'])==4
assert len(call('papers'))>=6
assert call('papers/web%20technology')
for path in ['papers/analysis/web%20technology','papers/analyze','papers/analyze/web%20technology','unit-analysis/web-technology','notes/web-technology','mock-tests?subject=web%20technology']:assert call(path)
assert call('predictions/web%20technology')['veryHigh']
u=dict(name='QA',email=uuid.uuid4().hex+'@example.org',password='test-1234')
post('auth/register',u,201)
post('auth/register',u,400)
token=post('auth/login',u)
assert call('user/profile')['user']['name']=='QA'
assert call('user/profile','PUT',{'name':'Student QA'})['user']['name']=='Student QA'
assert call('user/storage')['limitBytes']>0
call('user/storage/cache','DELETE')
first=token
token=post('auth/login',u)
other=next(d for d in call('user/sessions')['sessions'] if not d['isCurrent'])
call('user/sessions/'+other['sessionId'],'DELETE')
second=token
token=first
call('user/profile',status=401)
token=second
post('user/sessions/revoke-others',{})
post('papers/upload',{},400)
p=post('papers/upload',dict(subject='web technology',content='Servlet '*20),201)
assert 'SERVLET' in call('predictions/web%20technology')['veryHigh']
pdf=base64.b64encode(Path(__file__).with_name('paper.pdf').read_bytes()).decode()
q=post('papers/upload-pdf',dict(pdfBase64=pdf),201)
assert q['ragChunksIndexed']>0 and 'AJAX' in q['parsed']['rawText'] and q['parsed']['groups']
assert call('ai-notes/Servlet')['diagram']['nodes']
assert call('ai-notes/stream/Servlet')['notes']
assert call('ai-notes/stream/TCP%2FIP')['notes']
msg=dict(message='Explain Servlet life cycle',subject='Web Technology',answerMode='8-mark')
assert post('ai-chat',msg)['sources']
assert post('ai-chat/stream',msg)['cached']
post('ai-chat',dict(message=''),400)
assert len(post('mock-tests/generate',dict(subject='Web Technology',topic='Servlet',count=3),201)['questions'])==3
assert call('ai-chat/telemetry')['totalRequests']>=5
for row in [p,q['paper']]:call('papers/'+row['id'],'DELETE')
assert call('billing/subscription')['quotas']['aiNotes']['used']>0
order=post('billing/create-order',dict(planId='starter',billingCycle='annual'))
assert order['demo']
pay=dict(planId='starter',razorpay_order_id=order['order']['id'],razorpay_payment_id='pay_test',razorpay_signature='sig_verified_card_sppu')
assert post('billing/verify-payment',pay)['subscription']['planId']=='starter'
post('billing/verify-payment',pay,400)
assert call('billing/invoices')['invoices'][0]['amount']==799*12
post('billing/change-plan',dict(planId='free'))
post('billing/webhook',dict(event='test'))
post('user/change-password',dict(currentPassword=u['password'],newPassword='test-5678'))
u['password']='test-5678'
token=post('auth/login',u)
call('user/account','DELETE')
call('user/profile',status=401)
u['email']='disable-'+u['email']
post('auth/register',u,201)
token=post('auth/login',u)
post('user/disable',{})
call('user/profile',status=401)
print('PASS')
