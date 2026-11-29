import {test,expect,type Page} from '@playwright/test'
const cases=[
 {name:'Go Hello World',code:'package main\nimport "fmt"\nfunc main(){fmt.Println("Hello Go!")}',want:'Hello Go!'},
 {name:'Go stdin',code:'package main\nimport "fmt"\nfunc main(){var a,b int;fmt.Scan(&a,&b);fmt.Println(a+b)}',stdin:'100 200\n',want:'300'},
 {name:'Go slice map pointer',code:'package main\nimport("fmt";"sort")\nfunc main(){v:=[]int{30,10,20};sort.Ints(v);m:=map[string]int{"a":100};p:=&v[0];*p=5;fmt.Println(v,m["a"])}',want:'[5 20 30] 100'},
 {name:'Go struct generics',code:'package main\nimport("fmt";"slices")\ntype Person struct{Name string;Age int}\nfunc first[T any](v []T)T{return v[0]}\nfunc main(){v:=[]int{3,1,2};slices.Sort(v);p:=Person{"Tom",30};fmt.Println(first(v),p.Name,p.Age)}',want:'1 Tom 30'},
 {name:'Go goroutine channel',code:'package main\nimport "fmt"\nfunc main(){ch:=make(chan int);go func(){ch<-42}();fmt.Println(<-ch)}',want:'42'},
 {name:'Go JSON',code:'package main\nimport("fmt";"encoding/json";"strings")\nfunc main(){b,e:=json.Marshal([]string{strings.ToUpper("go")});if e!=nil{panic(e)};fmt.Println(string(b))}',want:'["GO"]'},
 {name:'Go compile error',code:'package main\nfunc main(){var n int="hello";_=n}',status:'ERROR',want:'cannot use',exit:2},
 {name:'Go nonzero exit',code:'package main\nimport "os"\nfunc main(){os.Exit(7)}',status:'ERROR',exit:7},
 {name:'Go infinite loop',code:'package main\nfunc main(){for{}}',status:'TIMEOUT'},
]
async function run(page:Page,code:string,stdin=''){
 await page.evaluate(code=>localStorage.setItem('oca-v3-drafts',JSON.stringify({'Go:intro':code})),code)
 await page.reload();await page.getByLabel('程式語言').selectOption('Go');await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await page.locator('#stdin').fill(stdin);await page.getByRole('button',{name:'▶ 執行',exact:true}).click()
}
for(const c of cases)test(c.name,async({page})=>{test.setTimeout(360000);await page.goto('/');await run(page,c.code,c.stdin);await expect(page.locator('.terminal .section-head')).toContainText(c.status??'SUCCESS',{timeout:310000});if(c.want)await expect(page.locator('.terminal > pre')).toContainText(c.want);if(c.exit!==undefined)await expect(page.locator('.terminal > small')).toContainText('結束代碼：'+c.exit);else if(!c.status)await expect(page.locator('.terminal > small')).toContainText('結束代碼：0')})
test('Go on demand, cache download, offline compile and scoped removal',async({page,context})=>{
 test.setTimeout(600000);await page.goto('/');await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:120000}).toBe(true)
 const count=()=>page.evaluate(async()=>{const names=await caches.keys();let n=0;for(const name of names){const c=await caches.open(name);n+=(await c.keys()).filter(r=>/\/runtimes\/go-1\.27\.4\/assets\/.+\.(wasm|a)(\?|$)/.test(r.url)).length}return n})
 expect(await count()).toBe(0);const core=()=>page.evaluate(async()=>{const result:Record<string,number>={};for(const n of (await caches.keys()).filter(n=>n.startsWith('workbox-precache-')))result[n]=(await (await caches.open(n)).keys()).length;return result});const originalCore=await core();expect(Object.keys(originalCore).length).toBeGreaterThan(0);await page.getByRole('button',{name:'離線資源',exact:true}).click();const download=page.getByRole('button',{name:'下載 Go 離線資源'});await expect(download).toBeEnabled();await download.click();await expect(page.getByText('Go 所有資源已寫入快取，請斷網驗收。')).toBeVisible({timeout:360000});expect(await count()).toBeGreaterThan(0)
 await context.setOffline(true);try{await page.reload();await run(page,'package main\nimport "fmt"\nfunc main(){fmt.Println("Offline Go",6*7)}');await expect(page.locator('.terminal .section-head')).toContainText('SUCCESS',{timeout:310000});await expect(page.locator('.terminal > pre')).toContainText('Offline Go 42')}finally{await context.setOffline(false)}
 await page.getByRole('button',{name:'離線資源',exact:true}).click();const clear=page.getByRole('button',{name:'清除 Go 快取'});await expect(clear).toBeEnabled();page.once('dialog',d=>d.accept());await clear.click();await expect(page.getByText('已清除 Go 二進位快取；其他語言與學習紀錄不受影響。')).toBeVisible();expect(await count()).toBe(0);expect(await core()).toEqual(originalCore)
})
