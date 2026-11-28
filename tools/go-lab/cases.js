export const cases=[
{name:'Hello World / fmt',code:'package main\nimport "fmt"\nfunc main(){fmt.Println("Hello Go!")}',expected:'Hello Go!\n'},
{name:'標準輸入 / fmt.Scan',code:'package main\nimport "fmt"\nfunc main(){var a,b int; if _,err:=fmt.Scan(&a,&b);err!=nil{panic(err)}; fmt.Println(a+b)}',stdin:'100 200\n',expected:'300\n'},
{name:'Slice / Map / sort / Pointer',code:'package main\nimport("fmt";"sort")\nfunc main(){v:=[]int{30,10,20};sort.Ints(v); m:=map[string]int{"a":100}; p:=&v[0]; *p=5;fmt.Println(v,m["a"])}',expected:'[5 20 30] 100\n'},
{name:'Struct / Generics / slices',code:'package main\nimport("fmt";"slices")\ntype Person struct{Name string;Age int}\nfunc first[T any](v []T)T{return v[0]}\nfunc main(){v:=[]int{3,1,2};slices.Sort(v);p:=Person{"Tom",30};fmt.Println(first(v),p.Name,p.Age)}',expected:'1 Tom 30\n'},
{name:'Goroutine / Channel',code:'package main\nimport "fmt"\nfunc main(){ch:=make(chan int);go func(){ch<-42}();fmt.Println(<-ch)}',expected:'42\n'},
{name:'JSON / strings',code:'package main\nimport("fmt";"encoding/json";"strings")\nfunc main(){b,e:=json.Marshal([]string{strings.ToUpper("go")});if e!=nil{panic(e)};fmt.Println(string(b))}',expected:'["GO"]\n'},
{name:'型別錯誤（預期編譯失敗）',code:'package main\nfunc main(){var n int="hello"; _=n}',failure:'compile'},
{name:'非零結束代碼',code:'package main\nimport "os"\nfunc main(){os.Exit(7)}',exitCode:7},
{name:'無限迴圈（預期中止）',code:'package main\nfunc main(){for{}}',failure:'timeout'}
];
