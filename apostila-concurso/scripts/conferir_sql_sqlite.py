import json,sqlite3,sys,collections
D=json.load(open(sys.argv[1],encoding='utf8'));bad=0
k=lambda r:json.dumps([round(x,6) if isinstance(x,float) else x for x in r]) 
n=lambda L:[k([float(x) if isinstance(x,(int,float)) else x for x in r]) for r in L]
for d in D:
    c=sqlite3.connect(':memory:');c.execute('PRAGMA case_sensitive_like=ON')
    for t,v in d['b'].items():
        c.execute(f"create table {t}({','.join(v['cols'])})")
        c.executemany(f"insert into {t} values({','.join('?'*len(v['cols']))})",v['linhas'])
    r=c.execute(d['s']).fetchall();a,b=n(r),n(d['r'])
    if (a!=b) if d['o'] else (sorted(a)!=sorted(b)): bad+=1; bad<5 and print(d['s'],r,d['r'])
print(len(D),'consultas comparadas com SQLite; diferentes:',bad,sqlite3.sqlite_version)
