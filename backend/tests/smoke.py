"""Starts new test expeditions. Run against an isolated development database only."""
import http.cookiejar, json, urllib.request as u, urllib.error, sys
def browser():
    return u.build_opener(u.ProxyHandler({}),u.HTTPCookieProcessor(http.cookiejar.CookieJar()))
a,b=browser(),browser()
base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:5084"
def req(path,body=None,status=200,user=a):
    method,path=path.split()
    request=u.Request(base+"/api/"+path,method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type":"application/json"})
    try: response=user.open(request,timeout=10)
    except urllib.error.HTTPError as error: response=error
    raw=response.read()
    assert response.status==status,(path,response.status,raw[:400])
    if status==200: return json.loads(raw)
assert req('GET health')['status']=='connected'
req('GET GameSession/continue',status=404)
one=req('POST GameSession/start')
req('PUT GameSession/select-character',{'selectedCharacter':'string'},400)
req('PUT GameSession/select-character',{'selectedCharacter':'Lara'})
req('PUT GameSession/intro-complete')
levels=req('GET Level/all')
assert len(levels)==8 and [l['levelNumber'] for l in levels if l['isUnlocked']]==[1]
req('GET Level/enter/5',status=403)
req('PUT Level/complete/8',status=403)
req('PUT Level/complete',{'levelNumber':0},400)
req('PUT Save',{'levelNumber':3},403)
req('GET Level/enter/1')
def verify(n,key,answer,status=200):
    return req('POST Puzzle/verify',dict(levelNumber=n,puzzleId=key,answer=answer),status)
req('PUT Level/complete/1',status=409)
req('PUT Save',dict(levelNumber=1,puzzles=[dict(puzzleId='letter',isSolved=True)]),409)
verify(1,'photo','bad',409)
assert not verify(1,'letter','bad')['isSolved']
assert verify(1,'letter','North')['attempts']==2
sample={'levelNumber':1,'checkpointData':{'hero':'Lara','activePuzzle':2},
    'inventory':[{'itemName':'letter','isUsed':False}],
    'evidence':[{'evidenceName':'mark'}],
    'puzzles':[{'puzzleId':'letter','hintsUsed':1}]}
for i in range(2): req('PUT Save',sample)
saved=req('GET Save')
assert all(len(saved[k])==1 for k in ('puzzles','inventory','evidence'))
assert saved['levels'][0]['attempts']==2 and saved['levels'][0]['hintsUsed']==1
assert json.loads(req('GET GameSession/continue')['levels'][0]['checkpointData'])==sample['checkpointData']
req('GET GameSession/continue',status=404,user=b)
req('POST GameSession/start',user=b)
req('PUT GameSession/select-character',{'selectedCharacter':'Ethan'},user=b)
assert req('GET Save',user=b)['inventory']==[]
assert verify(1,'photo','D4')['isSolved']
assert verify(1,'chest','North|D4|Anchor')['isSolved']
assert req('PUT Level/complete',{'levelNumber':1})['unlockedLevel']==2
req('PUT Level/complete/1')
assert req('GET Level/progress')['progressPercentage']==12.5
for key,answer in [('workstation','PINE0415'),('journal','LABGATE'),('route','Track C|campfire|branch|signpost|North-East Ridge')]:
    assert verify(2,key,answer)['isSolved']
req('PUT Level/complete/2')
for n in [3,4]:
    ids=req('GET Puzzle/status')['required']
    data={'seed':123,'hero':'Lara','v':1,'flags':{'done':True},'hints':{'test':2},'notes':['test'],'inv':['photo']}
    payload={'levelNumber':n,'checkpointData':data}
    req('PUT Save',payload,400)
    data['flags']={}
    for key in ids:
        data['flags'][key]=True
        req('PUT Save',payload)
    data['seed']=456
    req('PUT Save',payload,400)
    assert not req('GET Puzzle/status')['remaining']
    assert req('GET Level/enter/'+str(n))['hintsUsed']==2
    req('PUT Level/complete/'+str(n))
assert req('GET Level/progress',user=b)['progressPercentage']==0
assert req('GET GameSession/continue')['gameSessionId']==one['gameSessionId']
assert not verify(5,'stage1','invalid-test-value')['isSolved']
req('PUT Level/complete/5',status=409)
print('PASS: two sessions, heroes, intro, locks, checkpoint, inventory, evidence, hints, progression 1–4 and Level 5 rejection')
