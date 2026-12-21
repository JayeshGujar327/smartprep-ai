"""Convert mongoexport JSON arrays/JSONL from a backed-up MERN database to new JSON records.
No credentials or live database access. Do not run against an initialized destination."""
import argparse,json,pathlib,re,datetime,tempfile,os
def normalize(value):
    if isinstance(value,list):return [normalize(v) for v in value]
    if not isinstance(value,dict):return value
    if set(value)=={'$oid'}:return value['$oid']
    if set(value)=={'$date'}:
        d=value['$date']
        if isinstance(d,dict):d=datetime.datetime.fromtimestamp(int(d['$numberLong'])/1000,datetime.timezone.utc).isoformat().replace('+00:00','Z')
        return d
    if len(value)==1:
        for k in ('$numberLong','$numberInt','$numberDouble','$numberDecimal'):
            if k in value:return float(value[k]) if k in ('$numberDouble','$numberDecimal') else int(value[k])
    return {k:normalize(v) for k,v in value.items() if k!='__v'}
def load(path):
    t=path.read_text(encoding='utf-8-sig').strip()
    if not t:return []
    try:r=json.loads(t);return r if isinstance(r,list) else [r]
    except json.JSONDecodeError:return [json.loads(line) for line in t.splitlines() if line.strip()]
def convert(source):
    now=datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00','Z')
    data={};emails=set()
    for original,target in [('users','users'),('questionpapers','papers'),('mocktests','tests')]:
        for raw in load(source/(original+'.json')):
            row=normalize(raw);row['id']=str(row.pop('_id',row.get('id','')))
            ident=row['id']
            if not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',ident):raise ValueError('Invalid legacy ID')
            key=f'{target}-{ident}.json'
            if key in data:raise ValueError('Duplicate legacy ID')
            if target=='users':
                email=row.get('email','').strip().lower()
                if not email or email in emails:raise ValueError('Missing or duplicate email')
                emails.add(email);row['email']=email
                if not re.fullmatch(r'\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}',row.get('password','')):raise ValueError('Invalid BCrypt hash')
                row['sessions']=[];row.pop('orders',None);row.pop('cacheVersion',None)
                row.setdefault('role','student');row.setdefault('status','active')
                sub=row.setdefault('subscription',{});sub.setdefault('planId','free');sub.setdefault('currentPeriodStart',now);sub.setdefault('currentPeriodEnd',now)
                quotas=row.setdefault('usageQuotas',{});quotas.setdefault('lastResetDate',now)
                for k,lim in [('aiNotes',10),('aiChat',50),('pyqVolume',100),('reconciliationJobs',10),('fuzzyMatchingChecks',100)]:quotas.setdefault(k,{'used':0,'limit':lim})
                row.setdefault('storageLimitBytes',524288000);row.setdefault('storageUsedBytes',0)
            elif target=='papers':
                if not all(isinstance(row.get(k),str) and row[k] for k in ('subject','examYear','examType','content')):raise ValueError('Malformed paper')
            elif not isinstance(row.get('questions'),list):raise ValueError('Malformed mock test')
            row.setdefault('createdAt',now);data[key]=row
    if not data:raise ValueError('No legacy records found')
    data['meta-initialized.json']={'id':'initialized'}
    return data
def main():
    p=argparse.ArgumentParser();p.add_argument('source',type=pathlib.Path);p.add_argument('destination',type=pathlib.Path);p.add_argument('--apply',action='store_true');p.add_argument('--mongo-export',action='store_true',help='Write JSON arrays for isolated mongoimport instead of local data');a=p.parse_args()
    data=convert(a.source);print({k:sum(n.startswith(k+'-') for n in data) for k in ['users','papers','tests']})
    if not a.apply:print('Dry run only. Add --apply to write a new destination.');return
    if a.destination.exists():raise ValueError('Destination must not exist')
    a.destination.parent.mkdir(parents=True,exist_ok=True)
    stage=pathlib.Path(tempfile.mkdtemp(prefix='migration-',dir=a.destination.parent))
    try:
        if a.mongo_export:
            for collection in ['users','papers','tests','meta']:
                rows=[dict(row,_id=row['id']) for name,row in data.items() if name.startswith(collection+'-')]
                (stage/('spring_'+collection+'.json')).write_text(json.dumps(rows,ensure_ascii=False),encoding='utf-8')
        else:
            for name,row in data.items():(stage/name).write_text(json.dumps(row,ensure_ascii=False),encoding='utf-8')
        os.rename(stage,a.destination)
    except Exception:
        import shutil;shutil.rmtree(stage,ignore_errors=True);raise
    print('Created isolated migration output. Old sessions must sign in again. Paper chunks rebuild automatically.')
if __name__=='__main__':main()
