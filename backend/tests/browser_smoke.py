"""Optional Chromium smoke test; requires Playwright and installed browser."""
from playwright.sync_api import sync_playwright
import os,sys
url='http://127.0.0.1:'+ (sys.argv[1] if len(sys.argv)>1 else '5173')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':900});page.set_default_timeout(10000)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 def visit(path):
  page.goto(url+'/'+path,wait_until='domcontentloaded')
  page.wait_for_function("document.body.innerText.trim().length>75")
  page.wait_for_timeout(300)
  print(path or '/',page.title(),len(page.locator('body').inner_text()),flush=True)
 for path in ['','about','calculator','register','login']:visit(path)
 page.locator('input[type=email]').fill('student@sppu.edu')
 page.locator('input[type=password]').fill('password123')
 page.locator('button[type=submit]').click()
 page.wait_for_url('**/dashboard')
 for path in 'dashboard pyq-analyzer subjects syllabus syllabus-explorer profile settings billing subscription mock-tests ai-notes ai-chat'.split():
  visit(path);assert '/login' not in page.url
  if path=='pyq-analyzer':
   page.get_by_text('Servlet Life Cycle',exact=False).first.wait_for(state='attached')
   page.get_by_role('button',name='Upload New Paper').click()
   page.get_by_text('Raw Paper Text',exact=True).click()
   page.locator('textarea[placeholder*="Paste the full"]').fill('Q1. (a) Explain Servlet test upload. (8 Marks)')
   with page.expect_response('**/api/papers/upload') as response:page.get_by_text('Upload & Analyze Paper',exact=True).click()
   assert response.value.status==201
  if path=='mock-tests':
   page.locator('[placeholder*="Optional unit"]').fill('Servlet')
   with page.expect_response('**/api/mock-tests/generate') as response:page.get_by_text('Generate 5 MCQs',exact=True).click()
   assert response.value.status==201
   page.get_by_text('Submit & Check Score',exact=True).click()
   page.get_by_text('Retake Test',exact=True).wait_for()
  if path=='ai-notes':
   page.locator('input[placeholder*="Normalization"]').fill('Servlet Life Cycle')
   page.get_by_role('button',name='Generate Notes').click()
   page.get_by_text('SPPU Topper Notes',exact=False).first.wait_for()
  if path=='ai-chat':
   box=page.locator('[placeholder*="Ask a question"]')
   box.fill('Explain Servlet life cycle')
   with page.expect_response('**/api/ai-chat/stream') as response:box.press('Enter')
   assert response.value.status==200
   page.get_by_text('Standard Definition',exact=False).first.wait_for()
 assert not errs,errs
 print('Browser PASS')
 browser.close()
