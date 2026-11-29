import { test, expect, type Page } from '@playwright/test'

const cases = [
  {name:'C Hello World',lang:'C',source:'#include <stdio.h>\nint main(void){puts("Hello C!");return 0;}',want:'Hello C!'},
  {name:'C rejects C++',lang:'C',source:'#include <iostream>\nint main(){std::cout << "bad";}',want:"'iostream' file not found",error:true},
  {name:'C malloc/free',lang:'C',source:'#include <stdio.h>\n#include <stdlib.h>\nint main(void){int *p=malloc(sizeof(int));if(!p)return 1;*p=100;printf("%d\\n",*p);free(p);return 0;}',want:'100'},
  {name:'C scanf',lang:'C',source:'#include <stdio.h>\nint main(void){int a,b;if(scanf("%d %d",&a,&b)!=2)return 1;printf("%d\\n",a+b);return 0;}',stdin:'100 200',want:'300'},
  {name:'C++ vector',lang:'C++',source:'#include <iostream>\n#include <vector>\nint main(){std::vector<int> v{10,20,30};for(int n:v)std::cout<<n<<"\\n";}',want:'10\n20\n30'},
  {name:'C++ cin',lang:'C++',source:'#include <iostream>\nint main(){int a,b;if(!(std::cin>>a>>b))return 1;std::cout<<a+b<<"\\n";}',stdin:'100 200',want:'300'},
  {name:'C17',lang:'C',source:'#include <stdio.h>\nint main(void){printf("%ld\\n",(long)__STDC_VERSION__);}',want:'201710'},
  {name:'C++23',lang:'C++',source:'#include <iostream>\nint main(){std::cout<<__cplusplus<<"\\n";}',want:'202302'},
]
async function load(page:Page, language:string, source?:string, stdin='') {
  await page.goto('/')
  await page.evaluate(({language,source})=>{
    localStorage.setItem('oca-v3-drafts',JSON.stringify(source===undefined?{}:{[language+':intro']:source}))
  },{language,source})
  await page.reload()
  await page.getByLabel('程式語言').selectOption(language);await page.getByRole('button',{name:'開始第一堂課',exact:true}).click()
  await page.locator('#stdin').fill(stdin)
  await page.getByRole('button',{name:'▶ 執行',exact:true}).click()
}
for(const c of cases) {
  test(c.name,async ({page})=>{
    test.setTimeout(150000)
    await load(page,c.lang,c.source,c.stdin)
    await expect(page.locator('.terminal .section-head')).toContainText(c.error?'ERROR':'SUCCESS',{timeout:130000})
    await expect(page.locator('.terminal > pre')).toContainText(c.want)
    if(!c.error)await expect(page.locator('.terminal > small')).toContainText('結束代碼：0')
  })
}
test('C infinite loop is terminated by the application',async ({page})=>{
  test.setTimeout(150000)
  await load(page,'C','int main(void){volatile unsigned int n=0;for(;;){++n;}}')
  await expect(page.locator('.terminal .section-head')).toContainText('TIMEOUT',{timeout:130000})
  await expect(page.getByRole('button',{name:'▶ 執行',exact:true})).toBeEnabled()
})
test('C nonzero exit is not reported as success',async ({page})=>{
  test.setTimeout(150000)
  await load(page,'C','int main(void){return 7;}')
  await expect(page.locator('.terminal .section-head')).toContainText('ERROR',{timeout:130000})
  await expect(page.locator('.terminal > small')).toContainText('結束代碼：7')
})
test('Clang cached offline compilation',async ({page,context,browserName})=>{
  test.skip(browserName!=='chromium','Chromium offline acceptance; Firefox manual verification remains required')
  test.setTimeout(300000)
  await page.goto('/')
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:90000}).toBe(true)
  await load(page,'C')
  await expect(page.locator('.terminal .section-head')).toContainText('SUCCESS',{timeout:130000})
  await expect.poll(()=>page.evaluate(async()=>{
    const cache=await caches.open('oca-clang-v1')
    const paths=(await cache.keys()).map(r=>new URL(r.url).pathname)
    const has=(name:string)=>paths.some(p=>p.endsWith('/'+name))
    return has('memfs.wasm')&&has('sysroot22.tar')&&((has('clang22.wasm')&&has('lld22.wasm'))||(has('clang22-noeh.wasm')&&has('lld22-noeh.wasm')))
  }),{timeout:60000}).toBe(true)
  await context.setOffline(true)
  try {
    await page.reload()
    for(const lang of ['C','C++']){
      await page.getByLabel('程式語言').selectOption(lang);await page.getByRole('button',{name:'開始第一堂課',exact:true}).click()
      await page.getByRole('button',{name:'▶ 執行',exact:true}).click()
      await expect(page.locator('.terminal .section-head')).toContainText('SUCCESS',{timeout:130000})
      await expect(page.locator('.terminal > pre')).toContainText('Hello World!')
    }
  } finally {await context.setOffline(false)}
})
