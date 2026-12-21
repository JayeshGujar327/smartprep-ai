import json,tempfile,unittest
from pathlib import Path
from import_legacy import convert
class MigrationTest(unittest.TestCase):
 def test_legacy_records(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)
   (p/'users.json').write_text(json.dumps([{'_id':{'$oid':'507f1f77bcf86cd799439011'},'email':'QA@EXAMPLE.COM','password':'$2b$10$'+'A'*53,'sessions':[{'sessionId':'old'}],'createdAt':{'$date':'2025-01-01T00:00:00Z'}}]))
   (p/'questionpapers.json').write_text(json.dumps([{'_id':'paper1','subject':'dbms','examYear':'2025','examType':'End Sem','content':'Normalization'}]))
   (p/'mocktests.json').write_text('[]')
   data=convert(p);u=data['users-507f1f77bcf86cd799439011.json']
   self.assertEqual(u['email'],'qa@example.com');self.assertEqual(u['sessions'],[]);self.assertEqual(u['createdAt'],'2025-01-01T00:00:00Z')
   self.assertIn('papers-paper1.json',data);self.assertIn('meta-initialized.json',data)
   (p/'users.json').write_text(json.dumps([{'_id':'bad','email':'test@example.org','password':'plaintext'}]))
   with self.assertRaises(ValueError):convert(p)
if __name__=='__main__':unittest.main()
