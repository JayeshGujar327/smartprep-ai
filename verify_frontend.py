"""Verify all original React source/public assets against the original MERN ZIP."""
import hashlib,pathlib,sys,zipfile
root=pathlib.Path(__file__).resolve().parent
with zipfile.ZipFile(sys.argv[1]) as source:
 expected={n.split('frontend/',1)[1]:source.read(n) for n in source.namelist() if '/frontend/' in n and not n.endswith('/') and n.split('frontend/',1)[1].startswith(('src/','public/'))}
actual={p.relative_to(root/'frontend').as_posix():p.read_bytes() for directory in ('src','public') for p in (root/'frontend'/directory).rglob('*') if p.is_file()}
missing=sorted(expected.keys()-actual.keys());added=sorted(actual.keys()-expected.keys());changed=sorted(k for k in actual.keys()&expected.keys() if actual[k]!=expected[k])
print(f'Original: {len(expected)}; Current: {len(actual)}; Missing: {missing}; Added: {added}; Changed: {changed}')
assert not missing and not changed and not added and expected
print('PASS: every original React source file and public asset is byte-identical.')
