import {test,expect} from '@playwright/test'
test('language overview and independent course menus',async({page})=>{
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'JavaScript 學習導覽'})).toBeVisible()
 const menu=page.getByRole('navigation',{name:'課程選單'}),language=page.getByLabel('程式語言')
 for(const [lang,course] of [['HTML','HTML 文件與標籤'],['CSS','選擇器與屬性'],['Java','Class、Object 與建構子'],['Rust','借用與可變參考'],['C','malloc 與 free'],['Go','Goroutine 與 Channel']]){
  await language.selectOption(lang!);await expect(page.getByRole('heading',{level:1})).toHaveText(`${lang} 學習導覽`);await expect(page.getByRole('heading',{name:'未來職涯方向'})).toBeVisible();await expect(menu).toContainText(course!);await expect(menu).not.toContainText('Binary Search');await expect(page.locator('.ide')).toHaveCount(0)
 }
 await language.selectOption('Rust');await expect(page.getByTestId('learning-overview')).toContainText('尚未整合執行環境');await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await expect(page.getByRole('button',{name:'▶ 執行',exact:true})).toBeDisabled()
})
test('separate data structures and algorithms retain interactive lessons',async({page})=>{
 await page.goto('/');const nav=page.getByRole('navigation',{name:'課程選單'});await page.getByRole('button',{name:'資料結構',exact:true}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('資料結構');await expect(nav).toContainText('Stack');await expect(nav).not.toContainText('Bubble Sort');await nav.getByRole('button',{name:/Stack 堆疊/}).click();await expect(page.getByRole('heading',{name:'互動圖解'})).toBeVisible();await page.getByRole('button',{name:'Push',exact:true}).click();await expect(page.locator('.visual')).toContainText('加入 40');await page.getByRole('button',{name:'演算法',exact:true}).click();await expect(nav).not.toContainText('Stack 堆疊');await nav.getByRole('button',{name:/Bubble Sort/}).click();await expect(page.getByRole('heading',{name:'互動圖解'})).toBeVisible();await page.getByRole('button',{name:'下一步',exact:true}).click();await expect(page.locator('.visual')).toContainText('比較索引')
})
test('drafts and completion survive navigation and reload',async({page})=>{
 await page.goto('/');await page.evaluate(()=>{localStorage.setItem('oca-v3-drafts',JSON.stringify({'JavaScript:intro':'console.log("saved draft")'}));localStorage.setItem('oca-v3-completed',JSON.stringify(['JavaScript:intro']))});await page.reload();await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await expect(page.getByRole('button',{name:'✓ 已完成（取消）'})).toBeVisible();await page.getByRole('button',{name:'▶ 執行',exact:true}).click();await expect(page.locator('.terminal pre')).toContainText('saved draft');await page.getByLabel('程式語言').selectOption('Python');await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await expect(page.getByRole('button',{name:'標記完成',exact:true})).toBeVisible();await page.getByLabel('程式語言').selectOption('JavaScript');await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await page.getByRole('button',{name:'▶ 執行',exact:true}).click();await expect(page.locator('.terminal pre')).toContainText('saved draft')
})
test('Linux and Git are clearly marked as planned, offline controls still work',async({page})=>{
 await page.goto('/');for(const area of ['Linux Server','Git']){await page.getByRole('button',{name:new RegExp('^'+area+'\\s*規劃中$')}).click();await expect(page.getByRole('heading',{level:1})).toHaveText(area);await expect(page.getByTestId('learning-overview')).toContainText('尚未提供');await expect(page.locator('.ide')).toHaveCount(0)}await page.getByRole('button',{name:'離線資源',exact:true}).click();await expect(page.getByRole('region',{name:'離線資源明細'})).toBeVisible()
})

test('wide overview and course-specific CSS preview',async({page})=>{
 await page.setViewportSize({width:2560,height:1440});await page.goto('/');const guide=page.getByTestId('learning-overview');await expect(guide).toBeVisible();const a=await guide.boundingBox(),b=await page.locator('main').boundingBox();expect(a!.width/b!.width).toBeGreaterThan(.90);
 const language=page.getByLabel('程式語言');await language.selectOption('HTML');const nav=page.getByRole('navigation',{name:'課程選單'});await expect(nav).toContainText('HTML 是什麼？');await expect(nav).toContainText('表單、標籤與按鈕');await language.selectOption('CSS');await expect(nav).toContainText('CSS 是什麼？');await nav.getByRole('button',{name:/Grid 二維排版/}).click();await page.getByRole('button',{name:'▶ 預覽',exact:true}).click();await expect(page.frameLocator('iframe[title="HTML/CSS 預覽"]').locator('.grid > div')).toHaveCount(4);
})


test('expanded language paths and new selection sort animation',async({page})=>{
 await page.goto('/');const nav=page.getByRole('navigation',{name:'課程選單'}),language=page.getByLabel('程式語言');
 for(const [lang,lesson] of [['Python','Decorator 裝飾器'],['C','realloc 與動態容量'],['C++','unique_ptr 獨占所有權'],['Go','Mutex 與 WaitGroup']]){await language.selectOption(lang!);await expect(nav).toContainText(lesson!)}
 await language.selectOption('Python');await page.getByRole('button',{name:'演算法',exact:true}).click();await nav.getByRole('button',{name:/Selection Sort/}).click();await expect(page.getByRole('heading',{name:'互動圖解'})).toBeVisible();await page.getByRole('button',{name:'下一步',exact:true}).click();await expect(page.locator('.visual')).toContainText('比較');
})

test('expanded Java Rust Kotlin remain teaching-only',async({page})=>{
 await page.goto('/');const nav=page.getByRole('navigation',{name:'課程選單'}),language=page.getByLabel('程式語言');
 for(const [lang,title] of [['Java','Virtual Thread 虛擬執行緒'],['Rust','Lifetime 生命週期標註'],['Kotlin','Sealed Class 與完整 when']]){
  await language.selectOption(lang!);await expect(nav).toContainText(title!);await nav.getByRole('button',{name:new RegExp(title!)}).click();await expect(page.getByRole('heading',{level:1})).toHaveText(title!);await expect(page.getByRole('button',{name:'▶ 執行',exact:true})).toBeDisabled();
 }
})

test('SQL dialect paths and PostgreSQL report',async({page})=>{
 await page.goto('/');const nav=page.getByRole('navigation',{name:'課程選單'}),language=page.getByLabel('程式語言');
 await language.selectOption('SQL (PostgreSQL)');await expect(nav).toContainText('IDENTITY 自動編號');await expect(nav).not.toContainText('AUTO_INCREMENT 與 LAST_INSERT_ID');
 await nav.getByRole('button',{name:/實作：部門薪資報表/}).click();await page.getByRole('button',{name:'▶ 執行',exact:true}).click();await expect(page.getByRole('heading',{name:'SQL 查詢結果'})).toBeVisible({timeout:60000});await expect(page.getByRole('cell',{name:'QA',exact:true})).toBeVisible();
 await language.selectOption('SQL (MySQL)');await nav.getByRole('button',{name:/AUTO_INCREMENT 與 LAST_INSERT_ID/}).click();await expect(page.getByRole('button',{name:'▶ 執行',exact:true})).toBeDisabled();
})

test('data structure custom operations and tree replay',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'資料結構',exact:true}).click();const nav=page.getByRole('navigation',{name:'課程選單'});await expect(nav).toContainText('B+ Tree');await expect(nav).toContainText('Fenwick Tree');await nav.getByRole('button',{name:/AVL Tree/}).click();const lab=page.getByTestId('structure-lab');await lab.getByLabel('自訂資料').fill('10,20');await lab.getByRole('button',{name:'套用資料'}).click();await lab.getByLabel('元素值').fill('30');await lab.getByRole('button',{name:'加入',exact:true}).click();await expect(lab.getByTestId('structure-message')).toHaveText('插入完成');await lab.getByRole('button',{name:'上一步',exact:true}).click();await expect(lab.getByTestId('structure-message')).toContainText('左旋');await nav.getByRole('button',{name:/Fenwick Tree/}).click();await lab.getByLabel('自訂資料').fill('2,4,6,8');await lab.getByRole('button',{name:'套用資料'}).click();await lab.getByLabel('元素值').fill('3');await lab.getByRole('button',{name:'前綴總和'}).click();await expect(lab.getByTestId('structure-message')).toHaveText('前 3 項總和 = 12');
})

test('algorithm custom sorting, KMP replay and graph validation',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'演算法',exact:true}).click();const nav=page.getByRole('navigation',{name:'課程選單'});await expect(nav).toContainText('0/1 Knapsack');await expect(nav).toContainText('Bellman-Ford');await nav.getByRole('button',{name:/Heap Sort/}).click();const lab=page.getByTestId('algorithm-lab');await lab.getByLabel('自訂資料').fill('9,2,2,-3');await lab.getByRole('button',{name:'套用資料'}).click();const progress=lab.locator('input[type=range]').last();await progress.focus();await progress.press('End');await expect(lab.getByTestId('algorithm-message')).toHaveText('排序完成');await expect(lab.locator('.al-cell strong')).toHaveText(['-3','2','2','9']);
 await nav.getByRole('button',{name:/KMP 字串匹配/}).click();await lab.getByLabel('文字',{exact:true}).fill('ababa');await lab.getByLabel('模式／第二字串').fill('aba');await lab.getByRole('button',{name:'套用資料'}).click();await lab.locator('input[type=range]').last().focus();await lab.locator('input[type=range]').last().press('End');await expect(lab.getByTestId('algorithm-message')).toHaveText('匹配位置：0,2');
 await nav.getByRole('button',{name:/Dijkstra/}).click();await lab.getByLabel('自訂圖的邊').fill('0,1,-1');await lab.getByRole('button',{name:'套用資料'}).click();await expect(lab.getByRole('alert')).toContainText('負權重');await lab.getByLabel('自訂圖的邊').fill('0,1,1;1,2,2');await lab.getByRole('button',{name:'套用資料'}).click();await expect(lab.getByRole('img',{name:'圖論操作圖'})).toBeVisible();
})
