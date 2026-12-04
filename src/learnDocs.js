/* 学习文档对照表（写死）：
   DOC_GROUPS —— 列表页分组数据，对应仓库 learn/ 目录里的真实笔记，按时间倒序；
   DOC_DETAILS —— 详情页内容，key 与列表条目的 id 一一对照，内容取自对应源笔记、
   润色整理后直接写死，并非运行时解析 markdown。
   新增笔记时：列表加条目（含 id / file），DOC_DETAILS 加同 id 的条目即可。 */

export const DOC_GROUPS = [
  {
    month: '2026.03',
    label: '框架与存储',
    docs: [
      { id: 'springboot', date: '03.20', title: 'Spring Boot 开发', level: '深入', desc: '起步依赖与自动配置，从空工程到可运行只差一条 java -jar。' },
      { id: 'spring', date: '03.14', title: 'Spring 开发', level: '深入', desc: '以 IoC 容器装配对象，从 XML 命名空间开始理解控制反转。' },
      { id: 'redis', date: '03.08', title: 'Redis 入门', level: '进阶', desc: '在 SQL 之外补上 NoSQL 的视角：内存键值存储的取舍与边界。' },
      { id: 'jdbc', date: '03.03', title: 'JDBC 编程', level: '进阶', desc: '编译期只依赖 java.sql，运行时换驱动即可替换底层数据库。' }
    ]
  },
  {
    month: '2026.02',
    label: '工程与进阶',
    docs: [
      { id: 'sql', date: '02.27', title: 'SQL 基础', level: '进阶', desc: '从层次、网状到关系模型，理解一张表如何装下一个班级。' },
      { id: 'xmljson', date: '02.24', title: 'XML 与 JSON', level: '进阶', desc: '两种最常用的数据交换格式：一个严谨可校验，一个轻量易阅读。' },
      { id: 'maven', date: '02.20', title: 'Maven 基础', level: '进阶', desc: 'pom.xml 统一依赖与构建，不同环境也能编译出同一版字节码。' },
      { id: 'functional', date: '02.14', title: '函数式编程', level: '进阶', desc: '同样的输入必有同样的输出，让副作用无处藏身。' },
      { id: 'datetime', date: '02.10', title: '日期与时间', level: '基础', desc: 'GMT、UTC 与时区，把「现在」这件事彻底搞清楚。' },
      { id: 'io', date: '02.06', title: 'IO 流', level: '基础', desc: '以内存为中心的输入输出，数据像自来水一样单向流动。' },
      { id: 'collection', date: '02.02', title: '集合框架', level: '基础', desc: 'List 有序、Set 去重、Map 键值映射，java.util 的三件套。' }
    ]
  },
  {
    month: '2026.01',
    label: '语言基础',
    docs: [
      { id: 'generic', date: '01.21', title: '泛型', level: '基础', desc: '用 T 占位任意类型，让集合在编译期就拦住类型错误。' },
      { id: 'annotation', date: '01.17', title: '注解', level: '基础', desc: '写给编译器与框架看的「元数据」，从 @Override 起步。' },
      { id: 'reflect', date: '01.13', title: '反射', level: '基础', desc: '运行期通过 Class 实例探看类结构，让程序学会照镜子。' },
      { id: 'exception', date: '01.09', title: '异常处理', level: '基础', desc: 'Throwable 之下的两条分支：何时捕获、何时抛出、何时记录。' },
      { id: 'oop', date: '01.05', title: '面向对象', level: '基础', desc: '封装的第一课：字段私有、方法开口，让对象自己管好自己。' }
    ]
  }
]

/* 详情页内容对照表：id → 润色后的笔记要点（对照 learn/ 源文件写死） */
export const DOC_DETAILS = {
  oop: {
    intro: '封装的第一课：字段私有、方法开口。从 class 的最小结构一路走到继承、接口、静态与包机制，最后把 String、包装类、枚举、record 这些天天打交道的核心类一次梳理清楚。',
    sections: [
      {
        h: '类：字段与方法',
        p: '类把数据（field）和行为（method）装在一起。field 用 private 收起来，外部想改只能走方法——这就是封装的起点。方法的标准写法是「修饰符 返回类型 方法名(参数列表) { 语句; return 返回值; }」，无返回值用 void，可省略 return。',
        list: [
          'this 指向当前实例，没有命名冲突时可以省略',
          '参数必须严格按定义传入，否则编译报错；String... name 可变参数可传 (a, b, c)，数组写法必须传数组、且可能为 null',
          '构造方法与类同名、无返回值也不写 void，必须配合 new；不写时编译器补一个默认构造',
          '字段不初始化时的默认值：引用类型 null、数值 0、布尔 false',
          '构造方法里可用 this(...) 调用另一个构造方法',
          '重载：同一个类中方法名相同、参数不同'
        ],
        code: `public class Person {
    private String name;              // 字段私有
    private int age;

    public Person(String name) { this.name = name; }
    public Person(String name, int age) {
        this(name);                   // this(...) 复用另一个构造方法
        this.age = age;
    }
    public void setAge(int age) { this.age = age; }  // 想改字段，走方法
}`
      },
      {
        h: '继承与多态',
        p: ['子类通过 extends 继承父类，拿到全部非 private 的字段与方法；没写 extends 的类默认继承 Object。构造子类时，编译器会在构造方法第一行自动插入 super()，所以父类必须存在无参构造，否则编译报错。', '多态的前提是「方法签名完全一致 + @Override」：同一句父类调用，落到不同子类身上执行各自的实现——遍历一群对象、各自按自己的方式计算（比如不同身份的税率），就是多态最典型的用法。'],
        list: [
          'private 成员子类拿不到；想只对子类开放用 protected（外部类仍不可访问）',
          '@Override 让编译器校验覆写签名是否正确',
          'super.method() 可在覆写中先借用父类逻辑',
          'final 方法禁止被覆写；final 字段初始化后不可再改（可在构造方法里赋值）'
        ]
      },
      {
        h: '抽象类与接口',
        p: ['只想让子类覆写、不想给默认实现的方法标记为 abstract；含抽象方法的类必须也是 abstract，无法实例化。子类不实现全部抽象方法，自己也只能是抽象类。', '接口是「纯抽象类」：没有实例字段，方法默认 public abstract（写不写都一样）。一个类只能 extends 一个父类，却能 implements 多个接口；接口之间用 extends 继承、不覆写则自动继承抽象方法。接口的 default 方法提供默认实现，子类可不覆写——但它访问不了实例字段，这是与抽象类普通方法最大的差别。']
      },
      {
        h: 'static：属于类，不属于实例',
        list: [
          '静态字段是类自己的：所有实例共享一份，任何实例改了大家都看得到，通常用 类.字段 读写',
          '静态方法没有 this，访问不了实例字段，只能碰静态字段——适合做工具类，如 Arrays.sort()、Math.random()',
          '接口只能有抽象方法，但可以有静态字段，且必须是 final 常量，规范上大写'
        ]
      },
      {
        h: '包与作用域',
        p: 'package 机制用来避免类名冲突：类文件第一行声明所属包，目录结构必须与包名一致。java.lang 是编译器自动导入的核心包。注意包没有父子关系——java.util 和 java.util.zip 是两个完全独立的包。',
        list: [
          'import 三种写法：完整包名.类名直接用 / import 单个类 / import 包.*',
          '类查找顺序：当前包 → import 的包 → java.lang.*',
          '作用域从小到大：private < 包作用域（什么都不写）< protected < public；protected 只对子类与同包开放',
          '不确定开放时先用包作用域；一个 .java 文件至多一个 public 类',
          '命名用倒置域名保证唯一，如 org.apache.xxx'
        ],
        code: `:: 包声明与目录一致，编译产物按包名嵌套落到 bin：
javac -d bin src\\com\\itranswarp\\sample\\Main.java

:: PowerShell 递归编译整个 src：
javac -d .\\bin (Get-ChildItem -Path .\\src -Recurse -Filter *.java).FullName`
      },
      {
        h: '核心类速览',
        list: [
          'String 底层是 char[]；比较用 equals() 而非 ==；常用 contains / indexOf / substring / strip / replace / split / join；占位符用 formatted() 或 String.format()',
          '内存中 String 永远是 Unicode；对外用 getBytes("UTF-8") 与 new String(bytes, UTF_8) 转换，UTF-8 是 1-4 字节可变长编码',
          '循环里拼字符串用 StringBuilder，普通 + 编译器也会转成它',
          'StringJoiner(分隔符, 开头, 结尾) 适合带首尾的拼接',
          '包装类型 Integer 等判等必须 equals；自动装箱拆箱是编译器的 valueOf / intValue 语法糖；优先用静态 valueOf 而不是 new',
          'JavaBean 规范：private 字段 + public 的 get / set / isXxx（IDE 里 Alt+Insert 生成）',
          'enum 枚举天然单例，name() 拿常量名、ordinal() 拿顺序，配 switch 最顺手；想带值就加 final 字段在构造器里赋值',
          'record Point(int x, int y) {} 是 Java 14 的不变数据类：字段全 final、自动生成访问器',
          'BigInteger / BigDecimal 任意精度不变类；BigDecimal 判等用 compareTo()，equals() 还会连小数位数（scale）一起比',
          'Math / Random 伪随机数；SecureRandom 真随机数'
        ],
        code: `record Point(int x, int y) {
    Point {                          // 紧凑构造器：只做校验
        if (x < 0 || y < 0) throw new IllegalArgumentException();
    }
}

new BigDecimal("1.0").equals(new BigDecimal("1.00"))    // false：位数不同
new BigDecimal("1.0").compareTo(new BigDecimal("1.00")) // 0：值相等`
      },
      {
        h: '匿名类与内部类',
        p: ['方法里可以直接 new 一个接口的匿名实现；「双花括号 + put」是匿名类 + 实例初始化块的语法糖。内部类分静态与非静态：Outer.Inner 静态内部类由外部直接 new Outer.Inner()；非静态的得先有实例再 outer.new Inner()。', '两条运行期经验：高版本字节码跑在低版本 JVM 抛 UnsupportedClassVersionError；NoSuchMethodError 说明运行时缺库方法——都是 LinkageError 家族。'],
        code: `Runnable r = new Runnable() {
    @Override
    public void run() {
        System.out.println("Hello, " + Outer.this.name);
    }
};`
      }
    ]
  },

  exception: {
    intro: 'Throwable 之下的两条分支：RuntimeException 随你去，Checked Exception 强迫你表态——要么捕获、要么 throws。再配上日志，错误才真正「有处可去」。',
    sections: [
      {
        h: '两条分支',
        p: '所有错误都继承 Throwable。RuntimeException（非检查异常）不强制处理，通常是程序 bug，如 NPE、数组越界；非 RuntimeException（检查异常）则被编译器强制要求 try…catch，或在方法签名上 throws 声明，比如文件不存在、编码不支持。',
        code: `public void process(byte[] bytes) throws UnsupportedEncodingException {
    // 要么方法上 throws，要么就地捕获：
    try {
        process(bytes);
    } catch (UnsupportedEncodingException e) {
        e.printStackTrace();          // 记录现场
    } finally {
        cleanup();                    // 有无异常都执行
    }
}`
      },
      {
        h: '捕获的细节',
        list: [
          '多个 catch 时子类必须写在前面，否则会被父类先截胡、后面永远走不到',
          '没有继承关系的异常可合并捕获：catch (A | B e)',
          'throw new XxxException(...) 主动抛出，方法也要对应 throws',
          '自定义异常：继承 RuntimeException 重写构造即可',
          'NullPointerException 是最常见错误——字符串默认值与其给 null 不如给 ""，早暴露早修复'
        ]
      },
      {
        h: '日志：别再 System.out.println',
        p: ['JDK 自带 Logger（Logger.getGlobal()）有 7 个级别：severe / warning / info / config / fine / finer / finest，足够替代控制台打印。', '生产上更常用三方方案：Commons Logging 会自动探测 Log4j、找不到才退回 JDK Logger，LogFactory.getLog(类.class) 拿实例；SLF4J 是同赛道竞品。Log4j 通过 classpath 里的 xml 配置目的地：Console 打屏幕、RollingFile 按大小切割并保留最近 10 份，报错可同时进终端、文件甚至数据库。LogBack 是它的后继竞品。'],
        code: `<Appenders>
    <Console name="console" target="SYSTEM_OUT">
        <PatternLayout pattern="\${log.pattern}" />
    </Console>
    <RollingFile name="err" fileName="log/err.log"
                 filePattern="log/err.%i.log.gz">
        <PatternLayout pattern="\${log.pattern}" />
        <Policies>
            <SizeBasedTriggeringPolicy size="1 MB" />   <!-- 按大小切割 -->
        </Policies>
        <DefaultRolloverStrategy max="10" />            <!-- 保留最近10份 -->
    </RollingFile>
</Appenders>`
      }
    ]
  },

  reflect: {
    intro: '运行期通过 Class 实例探看类结构，让程序学会照镜子——字段、方法、构造器都能拿出来调，甚至凭一个接口在运行时凭空造出实现类（动态代理）。',
    sections: [
      {
        h: '原理',
        p: '除基本类型外，每个类在 JVM 里都有唯一的 Class 实例。JVM 动态加载类：第一次用到才加载，因此可以在运行期按条件决定加载哪个类。在运行期通过 Class 实例获取类信息、操作类的能力，就叫反射（Reflection）。'
      },
      {
        h: '拿到 Class 的三种方式',
        code: `Class<?> c1 = String.class;                      // 类的静态变量 class
Class<?> c2 = "hello".getClass();                // 实例方法
Class<?> c3 = Class.forName("java.lang.String"); // 全限定名`
      },
      {
        h: '探看类结构',
        list: [
          '类信息：getName() / getSimpleName() / getPackage().getName() / isInterface() / isEnum() / isArray() / isPrimitive()；newInstance() 直接造实例（仅限 public 无参构造）',
          '字段：getField(s)() 只看 public（含父类）；getDeclaredField(s)() 看自身全部——私有成员先 setAccessible(true) 才能读写，JVM 拒绝时会失败',
          '方法：getMethod(name, 参数类型…) 拿 public（含父类），getDeclaredMethod 只看自身；拿到后 invoke(实例, 参数…) 调用，静态方法第一参数传 null',
          '反射同样遵循多态：实例的真实类型决定执行哪个实现',
          '构造器：getConstructor(s) 只能拿 public 的；带参数或非 public 要用 getDeclaredConstructor + setAccessible',
          '继承关系：getSuperclass() 拿父类、getInterfaces() 拿接口、instanceof 判断继承'
        ]
      },
      {
        h: '动态代理',
        p: '静态代理要手写实现类；动态代理在运行时自动生成接口的实现：定义一个 InvocationHandler 处理所有方法调用，交给 Proxy.newProxyInstance 生成实例。这个类编译期不存在，是 JVM 运行时造出来的。',
        code: `InvocationHandler handler = (proxy, method, args) -> {
    if (method.getName().equals("morning")) {
        System.out.println("Good morning, " + args[0]);
    }
    return null;
};

Hello h = (Hello) Proxy.newProxyInstance(
    Hello.class.getClassLoader(),   // 用的 ClassLoader
    new Class[] { Hello.class },     // 要实现的接口（至少一个）
    handler);                        // 方法调用的处理器
h.morning("Bob");`
      }
    ]
  },

  annotation: {
    intro: '注解是写给编译器与框架看的「元数据」：注释会被编译器忽略，注解却会被打包进 class、甚至常驻 JVM，等反射来读。@Override 只是起点。',
    sections: [
      {
        h: '三种保留形态',
        list: [
          '编译器注解：@Override 校验覆写、@SuppressWarnings 压警告——编译完就丢，不进 class',
          '工具注解：会被编译进 class 文件，供框架在编译期实现特殊功能',
          '运行期注解：@Retention(RetentionPolicy.RUNTIME)，一直存在 JVM 里，反射可读'
        ]
      },
      {
        h: '定义一个注解',
        p: '@interface 定义注解类。@Target 决定它能贴在哪（ElementType.TYPE 类、ElementType.METHOD 方法…）；@Retention 决定活多久。参数写「类型 参数名() default 默认值;」，可定义多个；只有一个参数时习惯命名为 value，使用时可省略参数名。',
        code: `@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Log {
    String value() default "";      // 唯一参数，习惯叫 value
}`
      },
      {
        h: '读取注解',
        p: ['Class / Field / Method 都能读：isAnnotationPresent(Log.class) 判断存不存在，getAnnotation(Log.class) 拿实例（没有返回 null）。', '典型用法是替代「空标记接口」：以前想给类打个标记得定义空接口，冗余；现在一个注解贴上，框架内部用反射读出元数据，对类、方法、字段做统一校验——校验不过就报错。Spring 的组件扫描、事务、参数校验，全走这条路。']
      }
    ]
  },

  generic: {
    intro: '用 T 占位任意类型，让集合在编译期就拦住类型错误。代价是「擦拭法」——泛型只活在编译期，运行时全是 Object，由此衍生出一堆规则与两个通配符。',
    sections: [
      {
        h: '基本使用',
        list: [
          'ArrayList<T> 限定元素类型；不写 T 就是 Object，get 出来还得强转',
          'ArrayList<Integer> 可以向上转型为 List<Integer>（接口转型没问题）',
          '但 T 之间不能协变：ArrayList<Integer> 不是 ArrayList<Number>，否则两种类型混装必炸',
          '泛型类里静态方法用不了类的 T，必须自己重新声明 <K>',
          '多个类型参数用 <T, K>'
        ],
        code: `public static <K> Pair<K> create(K first, K last) {  // 静态方法单独声明 <K>
    return new Pair<K>(first, last);
}`
      },
      {
        h: '擦拭法（Type Erasure）',
        p: '源码里写的泛型，到 JVM 执行时全被擦成 Object。所以：T 不能是基本类型（int 得换 Integer，包装后才是 Object 子类）；运行时无法判断带泛型的类型；不能直接 new T()——想实例化得传 Class<T> 参数。此外泛型方法别和 Object 已有的方法重名（如 equals），否则等于重复定义。'
      },
      {
        h: 'extends 上界：读优先',
        p: '? extends T 表示 T 或其子类。盒子比喻：这个盒子装的是 Animal 或它的某个子类，往外拿一定是 Animal，放心当 Animal 用；但编译器不知道它到底是「只能放 Cat」还是「只能放黑猫」的盒子，往里塞普通 Animal 万一盒子只认黑猫就乱套了。一句话：extends 盒子只管拿，不让随便放。'
      },
      {
        h: 'super 下界：写优先',
        p: '? super T 表示 T 或其父类。往里放 Cat、黑猫都行——黑猫本来就是猫；但拿出来时不知道盒子真实类型，只能当最顶层的 Object。一句话：super 盒子只管放，拿出来分不清。'
      }
    ]
  },

  collection: {
    intro: 'List 有序、Set 去重、Map 键值映射——java.util 的三件套。接口与实现分离、迭代器统一访问，底层再往里挖一层：HashMap 的数组 + 链表 + 红黑树。',
    sections: [
      {
        h: '设计哲学',
        list: [
          'Collection 下分 List（有序可重复）与 Set（不可重复）；Map 是独立的键值映射表',
          '接口与实现分离：List 是接口，ArrayList / LinkedList 是实现——变量尽量声明成接口类型',
          '访问集合永远走 Iterator 迭代器：调用者不需要知道集合内部怎么存',
          '支持泛型，一个集合只装一种类型的元素'
        ]
      },
      {
        h: 'List：ArrayList 还是 LinkedList',
        p: 'List 的行为和数组几乎一致：按索引排列，中间插删会把后面的元素整体搬动。List.of(1, 2, 3) 快速创建只读列表（List 本身只是接口，of 出来的不可修改）。',
        list: [
          'ArrayList：内部数组满了就建更大的新数组、整体复制；尾部增删快、内存省；指定位置插删要搬元素——默认选它',
          'LinkedList：双向链表，指定位置插删不搬元素，但按下标取要从头找；内存占用大；还实现了 Deque，可当队列用',
          'remove(int) 删下标、remove(Object) 删元素，两者重载；允许重复元素与 null',
          'contains 的判断标准是 equals：自反、对称、传递、一致四性质，实现时先 instanceof 再比字段'
        ]
      },
      {
        h: 'Map：HashMap 的底牌',
        p: ['Map<K,V> 是键值映射表，重复 key 会被后来的覆盖。常用 put / get（不存在返回 null）/ containsKey / keySet / entrySet（Map.Entry 的 getKey、getValue）遍历。HashMap 无序、默认开 16 个桶，空间换时间。', 'JDK8 的 HashMap 底层是数组 + 单向链表 + 红黑树：put 时对 key 做扰动 hash 映射到桶下标，碰撞就尾插进链表。树化要两个条件同时满足：链表节点 > 8 且数组容量 ≥ 64（容量不够先扩容，规避树化开销）；删除后节点 ≤ 6 退化回链表，中间的 7 是缓冲，防止在两种结构间反复横跳。get 同样 hash 寻址再遍历；hash 一致只是前置条件，必须 equals 判定 key 相等——自定义对象当 key，一定重写 hashCode() 和 equals()，否则存得进取不出。', '红黑树五条规则：根黑、NIL 空叶黑、红节点不能红红相连、任意节点到叶子黑高相同、节点非红即黑。它放宽了 AVL 的高度差 ≤ 1 限制：插入最多 2 次旋转、删除最多 3 次，优先改色而非旋转，增删开销更小。'],
        list: [
          'SortedMap 保证遍历按 key 顺序，实现是 TreeMap：key 必须实现 Comparable，或构造时传 Comparator（必须返回正确的 -1 / 0 / 1）',
          'key 是枚举就用 EnumMap：不需要 hashCode，内部紧凑无额外空间',
          'Properties 实现 Map 接口，读写 .properties（每行 key=value）；只能用 getProperty / setProperty；多个文件同 key 后读覆盖先读',
          '读取：p.load(new FileInputStream("setting.properties"))，或 load(getClass().getResourceAsStream(...))'
        ]
      },
      {
        h: 'Set：只有 key 的 Map',
        p: 'Set 存不重复元素，和 Map 的 key 一个脾气：必须正确实现 equals 与 hashCode，否则放得进、查不到。HashSet 无序（没实现 SortedSet）；TreeSet 实现 SortedSet，同样要求 Comparable 或 Comparator。add / remove / contains 各返回是否成功。'
      },
      {
        h: 'Queue、Deque 与栈',
        p: 'Queue 先进先出（FIFO），像超市收银台；与 List 的区别是：List 任意位置可插可删，Queue 只能队尾进、队首出。有的实现类有最大长度限制。',
        list: [
          '抛异常版 / 返回特殊值版两套：add / offer 入队，remove / poll 出队并删除，element / peek 看队首不删',
          '队列不能 add(null)：分不清是空集合还是存了 null',
          'PriorityQueue 按优先级出队——VIP 插队；优先级由 Comparable 排序决定',
          'Deque 双端队列：两端都能进出，addFirst / addLast 及对应的 offer / remove / get / poll / peek 系列；尽量用 Deque 声明类型',
          '没有 Stack 接口（历史遗留类就叫 Stack）：用 Deque 模拟，push = addFirst、pop = removeFirst、peek 看栈顶',
          'JVM 的方法调用就是栈：嵌套过深抛 StackOverflowError',
          '栈的经典应用——逆波兰表达式：1 + 2 * (9 - 5) 转成 1 2 9 5 - * +，数字压栈、遇运算符弹两个算完再压回，结束栈里就是 9'
        ]
      },
      {
        h: 'Iterator 与 Collections',
        list: [
          '每个集合实现 Iterable、返回 Iterator：对任何集合都是同一种访问模型，调用者对内部结构一无所知',
          'for (String s : list) 是迭代器的语法糖',
          '转数组：toArray() 返回 Object[]，toArray(new Integer[0]) 或 toArray(Integer[]::new) 返回对应类型',
          'Collections 工具类：emptyList / emptyMap / emptySet 空集合、singletonList / singletonMap / singleton 单元素集合、sort 排序、shuffle 洗牌'
        ]
      }
    ]
  },

  io: {
    intro: '以内存为中心的输入输出，数据像自来水一样在管道里单向流动。字节流管一切文件，字符流自动编解码；记住 try(){} 自动关流，小文件直接上 Files 工具。',
    sections: [
      {
        h: '一张地图',
        list: [
          'InputStream / OutputStream：字节流，以 byte 为单位，处理一切文件',
          'Reader / Writer：字符流，以 char 为单位，本质是「能自动编解码的字节流」，处理文本更方便',
          'java.io 是同步 IO（会阻塞之后的代码）；java.nio 提供异步',
          'IO 的错误都是 IOException：文件不存在读不了、没有权限写不了'
        ]
      },
      {
        h: 'File：文件与目录',
        p: 'new File(路径) 只是造了个对象，路径不存在也不报错；调用实例方法才真正碰磁盘。绝对相对路径都行，Windows 里 \\ 要写成 \\\\，Linux 用 /。',
        list: [
          '路径：getPath() 原样、getAbsolutePath() 绝对、getCanonicalPath() 规范',
          '文件：isFile / canRead / canWrite / canExecute / length；createNewFile 已存在则不动返回 false；delete；deleteOnExit 注册 JVM 退出时删——临时文件',
          '目录：isDirectory / list() / listFiles()（重载可过滤）；mkdir 建一层，mkdirs 连不存在的父目录一起建；delete 只能删空目录',
          'Path.of(".", "x", "y") 是更现代的静态写法，目录拼接遍历常用'
        ]
      },
      {
        h: '字节流两巨头',
        p: ['read() 逐字节读，返回 -1 表示读完；带缓冲区参数的重载一次读一批——系统先一口气读若干字节进缓冲区，维护指针指向未读部分，调用 read() 直接从缓冲区拿，避免每次真实 IO。write() 写字节；flush() 把缓冲区真正冲到目的地（字节先攒在内存 byte[] 里，满了才一次性写出）——通常不用手动调，close() 时会自动 flush。', '流是稀缺资源必须关闭：只要类实现了 AutoCloseable，就能用 try (InputStream in = new FileInputStream(...)) { }，编译器自动在 finally 里调 close。'],
        list: [
          'FileInputStream：最常用的最终数据源；ZipInputStream 是它的子类',
          'ByteArrayInputStream：数据源是内存里的 byte[]，没有真实 IO 调用',
          '输出对称：FileOutputStream / ByteArrayOutputStream'
        ]
      },
      {
        h: 'Filter：装饰器模式',
        p: '想给流附加功能就层层包装：new 功能1(new 功能2(new FileInputStream(...)))，返回的还是 InputStream。子类构造器 super(in) 把原始流传给父类存进 protected in，重写 read() 在调用底层 in.read() 的前后加功能。FileInputStream、ServletInputStream、Socket.getInputStream 都是最终数据源，谁都能被包。'
      },
      {
        h: 'Zip 与 classpath 资源',
        list: [
          '读 zip：new ZipInputStream(new FileInputStream(xxx))；getNextEntry() 返回 ZipEntry、null 表示结束；entry 是文件就不断 read() 到 -1',
          '写 zip：先 putNextEntry()，再 write()，完了 closeEntry() 结束这个文件的打包',
          '读项目内资源别用文件路径（Windows 能读、Linux 读不到）：getClass().getResourceAsStream("/xxx.properties") 拿 classpath 流，Properties.load() 一下就能读'
        ]
      },
      {
        h: '序列化与反序列化',
        p: '序列化把 Java 对象变成二进制 byte[]（ObjectOutputStream 干），反序列化把 byte[] 变回对象（ObjectInputStream 干）。能序列化的类必须实现 java.io.Serializable——没有任何方法的标记接口。反序列化报错通常是接收方没有对应类、或类版本不匹配。安全性无法保障，实践中只传 String 这类不含代码信息的内容。'
      },
      {
        h: '字符流与 Files 工具',
        list: [
          'FileReader / FileWriter 默认编码跟系统走，中文乱码就显式传 StandardCharsets.UTF_8',
          'InputStreamReader / OutputStreamWriter 是字节流 → 字符流的转换器，FileReader 就是它的便捷包装',
          'CharArrayReader / StringReader / StringWriter 把内存当数据源',
          'PrintStream 就是 System.out 的类型：print 各种类型、println 自动换行且不抛 IOException；PrintWriter 是 char 版',
          'Files 工具类一把梭：readAllBytes / readString / readAllLines / write / writeString / copy / move / delete / exists',
          'Files 的读写受内存限制，只适合小文件（配置文件）；大文件仍要走流式，每次处理一部分'
        ],
        code: `// 读文本（UTF-8）一步到位，只适合小文件：
String s = Files.readString(Path.of("/path/to/file.txt"));

// 大文件按行流式处理：
try (Stream<String> lines = Files.lines(Path.of("/path/to/file.txt"))) {
    lines.forEach(System.out::println);
}`
      }
    ]
  },

  datetime: {
    intro: 'GMT、UTC 与时区，把「现在」这件事彻底搞清楚。旧 API（Date / Calendar）能看懂就行，日常写代码请直奔 java.time。',
    sections: [
      {
        h: '概念先行',
        list: [
          '同一时刻，不同时区的本地时间不同；GMT+08:00 与 UTC+08:00 等价，一般用 UTC——每隔几年有闰秒，联网时钟会自动与时间服务器同步',
          'CST 是中国时间也是美国中部时间的缩写，歧义缩写不能用；时区请写「州/城市」如 Asia/Shanghai',
          '夏令时美国还在用，计算交给库，别自己算',
          'Locale 本地化：日期 zh_CN 是 2016-11-30、en_US 是 11/30/2016；金额 12,000.00 与 12000.00，用 NumberFormat.getCurrencyInstance(Locale.US).format(n)'
        ]
      },
      {
        h: '旧 API：能看懂就行',
        list: [
          'Date 的坑：getYear() 要 +1900、getMonth() 返回 0-11 要 +1、getDate() 才是几号；格式化用 new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(date)',
          'Calendar 相比 Date 多了日期运算：getInstance() 创建；get(Calendar.YEAR / MONTH / DAY_OF_MONTH / DAY_OF_WEEK / HOUR_OF_DAY / MINUTE / SECOND / MILLISECOND)；clear() 清零、set(...) 设置、getTime() 转 Date',
          'TimeZone 负责时区转换：getDefault() 当前时区、getTimeZone("GMT+09:00") 或 ("America/New_York")'
        ]
      },
      {
        h: 'java.time：日常主力',
        list: [
          '本地三件套：LocalDate（日期）、LocalTime（时间）、LocalDateTime（日期+时间）——不带时区',
          'ZonedDateTime 带时区的日期时间；Instant 是高精度时间戳：now().getEpochSecond() 秒（常用）、toEpochMilli() 毫秒',
          'ZoneId / ZoneOffset 时区；Duration 时间间隔',
          'now() 取当前；of(...) 指定——注意月份不用加一，写 11 就是 11 月；DateTimeFormatter 负责格式化展示',
          'LocalDateTime 与 LocalDate / LocalTime 之间用 toLocalDate() / toLocalTime() 互转',
          'long 时间戳省空间、效率高、不依赖数据库，传递时优先'
        ],
        code: `LocalDate d = LocalDate.now();                 // 当前日期
LocalTime t = LocalTime.now();                 // 当前时间
LocalDateTime dt = LocalDateTime.now();       // 日期和时间
LocalDate d2 = LocalDate.of(2019, 11, 30);    // 2019-11-30，11 就是 11 月
LocalTime t2 = LocalTime.of(15, 16, 17);      // 15:16:17`
      }
    ]
  },

  functional: {
    intro: '同样的输入必有同样的输出，让副作用无处藏身。Lambda 替代匿名类、方法引用再省一层、Stream 链式惰性求值——Java 的函数式三连。',
    sections: [
      {
        h: '纯函数',
        p: '把静态方法视为独立函数、实例方法视为自带 this 参数的函数。输入确定则输出确定，这种没有副作用的纯函数最好测试、最好推理；而允许状态变化的函数，内部变量状态不确定，同样的输入可能得到不同的输出。函数式编程还允许把函数本身当参数传进另一个函数、或当返回值返回——别名 Lambda 演算。'
      },
      {
        h: 'Lambda 与函数式接口',
        p: '只有「单方法接口」（FunctionalInterface）能被 Lambda 替换。Comparator 的方法一大堆，但抽象方法只有 compare 一个——equals 来自 Object 不算数，其他都是 default / static——所以它也是函数式接口。@FunctionalInterface 注解让编译器帮忙校验。',
        code: `String[] array = { "Apple", "Orange", "Banana", "Lemon" };

// 匿名类写法：
Arrays.sort(array, new Comparator<String>() {
    public int compare(String s1, String s2) { return s1.compareTo(s2); }
});

// Lambda 写法（只有一行返回时，return 和大括号都能省）：
Arrays.sort(array, (s1, s2) -> s1.compareTo(s2));`
      },
      {
        h: '方法引用',
        list: [
          '静态方法：Arrays.sort(array, Main::cmp)——被引用方法的签名必须与函数式接口一致',
          '实例方法：Arrays.sort(array, String::compareTo)——第一个参数当 this，等于 s1.compareTo(s2)',
          '构造方法：names.stream().map(Person::new)——构造器参数与 map 需要的函数对得上',
          '效果都是「不写实现类，直接指认一个现成方法」'
        ]
      },
      {
        h: 'Stream：惰性的元素序列',
        p: 'Stream 顺序输出任意 Java 对象实例——元素不必预先躺在内存里，可以实时计算，个数可以是有限的也可以是无限的。它还可以轻易转换成另一个 Stream 而不动原 Stream 本身；转换只是登记不执行，直到 forEach 这类真正需要输出元素的操作出现，才一口气计算——所以通常写成链式，代码更简洁。',
        list: [
          '创建：Stream.of("A", "B")、Arrays.stream(数组)、集合.stream()',
          'Stream.generate(supplier) 不断调 get() 产生元素——保存的是算法，可表示无限序列',
          'Files.lines(path) 把文件变成 Stream，每个元素是一行',
          '泛型不支持基本类型：Stream<Integer> 频繁装箱拆箱，改用 IntStream / LongStream / DoubleStream'
        ],
        code: `Stream<BigInteger> naturals = createNaturalStream();  // 不计算
Stream<BigInteger> s2 = naturals.map(n -> n.multiply(n)); // 不计算
Stream<BigInteger> s3 = s2.limit(100);                   // 不计算
s3.forEach(System.out::println);                         // 此刻才计算

// 基本类型流，避免装箱：
IntStream is = Arrays.stream(new int[] { 1, 2, 3 });
LongStream ls = List.of("1", "2", "3").stream()
        .mapToLong(Long::parseLong);`
      },
      {
        h: '转换与聚合',
        list: [
          '转换方法：map 转换、filter 过滤（true 保留）、sorted 排序（需 Comparable 或传 Comparator）、skip 跳过前 n、limit 截前 n、concat 合并、flatMap 拍平',
          'flatMap 直觉：订单 1 的商品小流 [A, B] 不当整体，把 A、B 拆进大流；订单 2 的 [C] 也放进去，最终大流 A, B, C',
          'collect 聚合成集合：Collectors.toList() / toSet() / toMap(k, v)；groupingBy(分组依据, 收集器) 按返回值分组',
          'toArray(String[]::new) 直接转数组',
          'reduce(初始值, (累计, 当前) -> 新累计) 直接折算出结果；不给初始值用第一个元素，可能没有结果，所以返回 Optional——isPresent() 判断、get() 取值'
        ],
        code: `List<String> props = List.of("profile=native", "debug=true", "interval=500");

Map<String, String> map = props.stream()
        .map(kv -> kv.split("=", 2))
        .collect(Collectors.toMap(ss -> ss[0], ss -> ss[1]));

// flatMap：把每个订单的商品列表拍平成一个流：
List<Product> all = orders.stream()
        .flatMap(o -> o.getProducts().stream())
        .collect(Collectors.toList());`
      }
    ]
  },

  maven: {
    intro: 'pom.xml 统一依赖与构建：不同环境也能编译出同一版字节码。生命周期、goal、mvnw、多模块——工程化的第一块拼图。',
    sections: [
      {
        h: 'pom.xml 骨架',
        list: [
          '<properties> 是变量区：sourceEncoding 定源码编码（UTF-8），compiler.release / source / target 定 JDK 与 class 版本，防止各人环境不一致',
          '<dependencies> 依赖组，每个依赖三坐标：groupId 组织名（Java 包名风格）、artifactId 包名、version 版本',
          '找包上 search.maven.org 搜'
        ],
        code: `<properties>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <maven.compiler.release>21</maven.compiler.release>
</properties>`
      },
      {
        h: '安装与配置',
        p: '解压 Maven 后把环境变量指向它的 bin；conf/settings.xml 配两件事：<localRepository> 指定本地仓库位置（依赖第一次从中央仓库下载，之后全走本地）；<mirror> 把中央仓库换成镜像加速。',
        code: `<mirror>
    <id>aliyunmaven</id>
    <mirrorOf>central</mirrorOf>
    <name>阿里云中央仓库</name>
    <url>https://maven.aliyun.com/repository/public</url>
</mirror>`
      },
      {
        h: '依赖的 scope',
        list: [
          'compile：编译就要用（默认），如 commons-logging',
          'test：只在测试的编译与运行时用，如 junit',
          'runtime：编译不用、运行时才需要——MySQL 的 JDBC 驱动是典型，代码只依赖 java.sql',
          'provided：编译要、运行时环境自带——servlet-api 由 Servlet 服务器内置'
        ]
      },
      {
        h: '生命周期与 goal',
        p: '构建按生命周期（lifecycle）推进，一个生命周期是若干阶段（phase）的有序列表；执行某个 phase 会把它前面的 phase 全部按序跑完。真正干活的是 goal——插件的执行单元，类似方法；执行一个 phase 会触发一个或多个 goal，同一个 phase 可以绑定多个 goal。',
        list: [
          'default 生命周期常用阶段：validate → compile 编译 → test 测试 → package 打包 → install 装进本地仓库 → deploy 发布',
          'clean 是另一个生命周期，clean 只是其中的 phase（注意它不是 lifecycle）',
          'mvn clean package = 先跑到 clean 生命周期，再跑到 default 的 package，通常理解为清掉产物再打包',
          'phase compile 触发 compiler:compile；phase test 触发 compiler:testCompile + surefire:test',
          '通常执行 phase，不直接执行 goal'
        ]
      },
      {
        h: 'mvnw 与多模块',
        list: [
          'Maven Wrapper 给项目绑定独立版本的 Maven：mvn wrapper:wrapper -Dmaven=3.9.0，目录多出 mvnw / mvnw.cmd，之后用 mvnw 替代 mvn，别人不装 Maven 也能用同一版本构建',
          '多模块：被引用模块先 install；依赖有传递性（直接 / 间接），冲突靠优先级、可选（隐藏）依赖、排除处理',
          '聚合：父 pom 或空 pom 里 <modules> 列出子模块，每次打包一起打；继承：子 pom 声明 <parent>，父里 <dependencyManagement> 统一版本（默认引用，子模块不感知谁继承了自己）',
          '<properties> 定义变量供别处引用；resource filtering 开 true 后，pom 变量可替换进配置文件',
          '<profiles> 定义 dev / test / prod 多环境变量，激活其中之一',
          'surefire 插件配 skipTests=true 跳过测试打包（命令行也行）',
          '私服三仓库：hosted 宿主仓库（自研 / 三方上传）、proxy 代理仓库（缓存中央）、group 仓库组（简化下载）'
        ]
      }
    ]
  },

  xmljson: {
    intro: '两种最常用的数据交换格式：XML 严谨可校验，JSON 轻量易阅读。解析分别走 DOM / SAX / Jackson，日常直接 Jackson 映射成 JavaBean。',
    sections: [
      {
        h: 'XML：DOM 解析',
        p: 'XML 是嵌套的树形结构，常用于配置文件与网络消息。DocumentBuilder.parse() 把整个文档读成一个 Document 对象（整棵树），再递归遍历取值——用起来省事，内存占得大。',
        code: `InputStream in = Main.class.getResourceAsStream("/book.xml");
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
DocumentBuilder db = dbf.newDocumentBuilder();
Document doc = db.parse(in);      // 树已在内存，接着按 Node 类型递归遍历`
      },
      {
        h: 'SAX：流式解析',
        p: 'SAX 基于流，一边读取一边解析，通过事件回调把数据交给调用者：startDocument → startElement → characters → endElement → endDocument。无论 XML 多大、内存占用都很小，代价是要自己继承 DefaultHandler 实现回调、状态自己维护。',
        code: `SAXParser parser = SAXParserFactory.newInstance().newSAXParser();
parser.parse(input, new DefaultHandler() {
    public void startElement(String uri, String local, String qName, Attributes attrs) {
        // 读到一个元素，如 <book>
    }
    public void characters(char[] ch, int start, int length) {
        // 读到字符内容
    }
});`
      },
      {
        h: 'Jackson：直接映射 JavaBean',
        p: 'DOM 方便但费内存，SAX 省内存但麻烦——Jackson 两头都要：new XmlMapper(new JacksonXmlModule()).readValue(input, Book.class) 直接返回映射好的实例，字段对上就完事。'
      },
      {
        h: 'JSON',
        list: [
          'JSON 只允许 UTF-8，天然没有编码问题；key 只能用双引号，特殊字符用 \\ 转义',
          '反序列化：mapper.readValue(input, Book.class)；JavaBean 需要提供无参构造方法',
          'mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)：JSON 多出的字段不报错',
          '时间等特定类型要注册模块：new ObjectMapper().registerModule(new JavaTimeModule())',
          '自定义字段解析：继承 JsonDeserializer<T>，字段上标 @JsonDeserialize(using = Xxx.class)；序列化同理 @JsonSerialize',
          '序列化：mapper.writeValueAsString(book)；同类库还有 GSON、JSON-lib'
        ],
        code: `public class IsbnDeserializer extends JsonDeserializer<BigInteger> {
    public BigInteger deserialize(JsonParser p, DeserializationContext ctx) throws IOException {
        String s = p.getValueAsString();      // 原始 JSON 字符串
        return s == null ? null : new BigInteger(s.replace("-", ""));
    }
}

public class Book {
    @JsonDeserialize(using = IsbnDeserializer.class)
    public BigInteger isbn;
}`
      }
    ]
  },

  jdbc: {
    intro: '编译期只依赖 java.sql，运行时换驱动即可替换底层数据库。Connection → Statement → ResultSet 三级资源，配上 PreparedStatement、事务、连接池，就是数据访问的完整拼图。',
    sections: [
      {
        h: '思想：面向接口访问数据库',
        p: 'JDBC 是 Java 访问数据库的标准接口，真正干活的是各厂商实现的驱动 jar。代码只 import java.sql，Maven 里驱动依赖的 scope 写 runtime——编译期用不到厂商类，运行时才加载。随时替换底层数据库，访问代码基本不变。'
      },
      {
        h: '连接与查询',
        p: 'URL 形如 jdbc:mysql://<host>:<port>/<db>?useSSL=false&characterEncoding=utf8（MySQL 的 utf8 对应 Java 的 UTF-8）。DriverManager.getConnection(url, user, password) 返回 Connection——Java 程序到数据库的连接（通常是 TCP），实现 Closeable，可用 try(){} 自动关。查询三部曲：createStatement() 建执行器 → executeQuery(sql) 拿 ResultSet → 反复 next() 逐行读。',
        code: `try (Connection conn = DriverManager.getConnection(JDBC_URL, USER, PASS)) {
    try (Statement stmt = conn.createStatement()) {
        try (ResultSet rs = stmt.executeQuery(
                "SELECT id, grade, name, gender FROM students WHERE gender=1")) {
            while (rs.next()) {              // 逐行前进
                long id = rs.getLong(1);     // 注意：列索引从 1 开始
                long grade = rs.getLong(2);
                String name = rs.getString(3);
                int gender = rs.getInt(4);   // 取值类型必须与列匹配，否则报错
            }
        }
    }
}`
      },
      {
        h: 'PreparedStatement：防注入 + 更快',
        p: '拼字符串查询会被 SQL 注入——传入的字符串本身就是 SQL，会被数据库照常执行。PreparedStatement 用 ? 占位、setObject(1, name) 填参，驱动先编译再传值，安全且更快。',
        list: [
          'executeQuery() 查询；executeUpdate() 增删改全走它，返回受影响行数',
          '插入想拿自增主键：prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)，然后 getGeneratedKeys()',
          '批量插入别循环 execute：addBatch() 暂存一轮参数、executeBatch() 一次执行',
          '批处理三坑：只 add 不 execute，数据永远进不了库；批次无限堆积容易内存溢出（一般几百条执行一次、清空批次）；每轮 set 没把所有 ? 赋完就 addBatch，会残留上一轮旧参数成脏数据'
        ],
        code: `String sql = "SELECT * FROM user WHERE login=? AND pass=?";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setObject(1, name);      // 替换第 1 个 ?
    ps.setObject(2, pass);      // 替换第 2 个 ?
    try (ResultSet rs = ps.executeQuery()) { ... }
}`
      },
      {
        h: '事务',
        p: '若干 SQL 构成的操作序列，要么全部执行成功、要么全部不执行——原子 / 一致 / 隔离 / 持久。并发下的三类问题：脏读（a 改完没提交，b 读到了，a 回滚，b 读到脏数据）、不可重复读（同一事务两次读同一行，中间被人改了提交，结果不一样）、幻读（两次按条件查，中间有人新增 / 删除，行数变了）。',
        code: `try {
    conn.setAutoCommit(false);   // 关闭自动提交
    insert(); update(); delete();
    conn.commit();               // 全部成功，提交
} catch (SQLException e) {
    conn.rollback();             // 有一步炸了，整体回滚
} finally {
    conn.setAutoCommit(true);    // 恢复自动提交，再关连接
}`
      },
      {
        h: '连接池与 MyBatis',
        p: '每次操作都建连、断连太贵——javax.sql.DataSource 连接池内部养着若干 Connection：调用时挑一个空闲的标记占用、返回，close 只是把连接标记回空闲，等待下次复用。池子本身创建也昂贵，所以做成全局变量、贯穿应用生命周期。常用 HikariCP（Spring Boot 自带默认），还有 C3P0、BoneCP、Druid。',
        list: [
          'HikariConfig：jdbcUrl / username / password，连接超时、空闲超时、maximumPoolSize 等',
          'MyBatis：@Mapper 接口交给容器自动代理实现，SQL 写注解或 XML',
          '#{} 是预编译 ? 占位（安全）；${} 直接拼 SQL（不安全），只用于列名、表名、排序字段',
          "LIKE 直接写 % 报错，用 concat('%', #{name}) 处理",
          '复杂 SQL 写 XML（与接口同路径同名）：mapper 的 namespace 是接口全类名，select 的 id 是方法名、resultType 是返回类型',
          '动态 SQL：where / set 标签配 if 判空去 and；foreach 标签批量（collection、item、separator、open、close）；sql + include 复用片段',
          '多表结果建 VO 类，查询列起别名对上字段即可'
        ],
        code: `HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:mysql://localhost:3306/test");
config.setUsername("root");
config.setPassword("******");
config.addDataSourceProperty("maximumPoolSize", "10");
DataSource ds = new HikariDataSource(config);   // 全局单例`
      }
    ]
  },

  sql: {
    intro: '从层次、网状到关系模型，理解一张表如何装下一个班级：主键维护实体、外键维护关系、B+ 树索引让查询不必全表扫。',
    sections: [
      {
        h: '关系模型与数据类型',
        p: '层次模型按树组织、网状模型按图组织、关系模型按表组织——现实赢家是关系模型。一个班级的学生装一张表，班级 id 关联另一张班级表，就是一对多。SQL 习惯关键字大写、表名列名小写；操作分三类：DDL 定义表结构（建删改表，DBA 干的）、DML 增删改数据、DQL 查询数据。',
        list: [
          'INT 4 字节 ±21 亿；BIGINT 8 字节 ±922 亿亿',
          'REAL / DOUBLE 浮点；DECIMAL(M, N) 定精度小数——财务计算专用，如 DECIMAL(20, 10)',
          'CHAR(N) 定长、VARCHAR(N) 变长；BOOLEAN / DATE / TIME / DATETIME',
          '各家数据库都有方言扩展，MySQL 的 REPLACE、ON DUPLICATE KEY 就是'
        ]
      },
      {
        h: '主键与外键',
        list: [
          '不用业务字段当主键（身份证号看着唯一也不行）；自增整数让数据库自动分配，或全局唯一 GUID / UUID（网卡 MAC + 时间戳 + 随机数）',
          '联合主键允许单列重复、组合唯一，不常用',
          '外键约束保证引用存在（班级表没有 99 班，学生就插不进去）；但约束性能不佳，实践中常退化为普通列、由程序自身保证逻辑正确',
          '一对多：学生表存 class_id 指向班级表；多对多：中间表把两个一对多缝起来（班级 ↔ 老师用第三张表互相 id）；一对一：大表按读写频率拆两张（常用与不常用字段分开），换取性能'
        ]
      },
      {
        h: '查询六件套',
        code: `-- 条件 / 投影 / 排序 / 分页：
SELECT id, name, score FROM students
WHERE score >= 80 AND class_id = 1
ORDER BY score DESC
LIMIT 3 OFFSET 0;      -- LIMIT = pageSize，OFFSET = pageSize * (页码 - 1)

-- 聚合：
SELECT COUNT(*) num, AVG(score), MAX(score) FROM students;`,
        list: [
          'WHERE 条件：AND / OR / NOT（优先级 NOT > AND > OR，拿不准就加括号）；投影查询给列起别名',
          "LIKE 'ab%' 匹配以 ab 开头的字符串，% 是占位符",
          '聚合函数 SUM / AVG / MAX / MIN 无匹配行返回 NULL（COUNT 返回 0）；可配 WHERE 统计',
          'ORDER BY 默认升序可省略，DESC 倒序；排序字段可能重复就再排一个',
          '多表查询 FROM a, b 是笛卡尔积（行数相乘、列数相加），性能要非常小心',
          '分页 OFFSET 越大查询效率越低'
        ]
      },
      {
        h: '连接查询',
        p: '套路固定：确定主表（FROM 表1）→ 连上需要的表（INNER JOIN 表2）→ 写连接条件（ON 表1.列 = 表2.列）→ 可选 WHERE / ORDER BY。INNER JOIN 只留两边都匹配的行；LEFT OUTER JOIN 保留左表全部、右表缺失补 NULL；RIGHT 对称；FULL 两边全保留、缺方补 NULL。',
        code: `-- 选出所有学生，同时返回班级名称：
SELECT s.id, s.name, s.class_id, c.name AS class_name, s.gender, s.score
FROM students s
INNER JOIN classes c ON s.class_id = c.id;`
      },
      {
        h: '增删改与 MySQL 实用命令',
        list: [
          'INSERT INTO 表 (字段...) VALUES (值...)：(值...)... 多组值逗号隔开；自增主键与有默认值的字段可不写',
          "UPDATE 表 SET 字段 = 值 WHERE ...：必须带 WHERE，否则全表遭殃；SET score = score + 10 也行",
          'DELETE FROM 表 WHERE ...：同样必须带 WHERE',
          'REPLACE INTO：记录存在先删后插；INSERT ... ON DUPLICATE KEY UPDATE：存在则更新指定字段；INSERT IGNORE：存在则跳过',
          'CREATE TABLE 新表 SELECT * FROM ... WHERE ...：查询快照，表结构与 SELECT 一致；INSERT INTO ... SELECT ...：把查询结果集写入表',
          '知道最优路径时 FORCE INDEX (idx_class_id) 强制走指定索引（索引必须存在）',
          '库表管理：SHOW DATABASES / CREATE DATABASE / USE / SHOW TABLES / DESC 表 / SHOW CREATE TABLE 表 / DROP TABLE；ALTER TABLE ... ADD / CHANGE / DROP COLUMN',
          '进入 mysql -u 用户 -p 密码；退出 EXIT；备份 mysqldump -u root -p 库名 > 路径（--routines 连存储过程），恢复把 > 换成 <'
        ]
      },
      {
        h: '事务与隔离级别',
        p: 'BEGIN 开启、COMMIT 提交、ROLLBACK 回滚——转账「扣款 + 到账」是经典的双语句事务，遵守 ACID。隔离级别由低到高：',
        code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- 或 ROLLBACK;`,
        list: [
          'Read Uncommitted：会脏读——读到别人未提交又回滚的数据',
          'Read Committed：会不可重复读——同一事务两次读同一行不一致',
          'Repeatable Read（MySQL 默认）：会幻读——读不到的记录更新却成功，再读又出现',
          'Serializable：最严格、最高安全、效率最低，无特殊场景不用'
        ]
      },
      {
        h: '索引：B+ 树与回表',
        p: ['给经常查询、值大多不一样的列建索引（区分度高才有意义）——像给书加目录，代价是增删改变慢（维护索引）、数据体积变大。explain 命令看效率，type / key / rows 一块看。命名：唯一索引 uk_ 开头、普通索引 idx_ 开头。', 'B+ 树的底牌：所有叶子节点在同一层、用指针串成全局有序链表；上层节点只存目录，按「左闭右开」的区间划分边界；节点以页为基本单位（InnoDB 一页 16KB）——从根往下查，三四层就管几千万行。主键索引（聚簇索引）的叶子带整行数据；二级索引（唯一 / 普通）叶子只存「列值 + id」，查到 id 还要回主键树再查一次行数据——这就是回表。'],
        list: [
          '联合索引：常用的列放前面，先按第一列排、再按第二列排；查第一列能用索引，单查第二列还是全表扫',
          '覆盖索引：要查的列联合索引里都有，直接从索引拿、不用回表——尽量别 SELECT *',
          "索引失效：对索引列做运算或函数（YEAR(x) = 2025）、前模糊 LIKE '%xxx'、类型不匹配（数字查字符串列）都会退化成全表扫描",
          '自增主键让新行总插在最右，页分裂最少'
        ]
      },
      {
        h: '表设计与 JOIN 铁律',
        list: [
          '第一范式：每列不可再拆；第二范式：非主键列要依赖整个主键；第三范式：不能存在传递依赖',
          '反范式：用户大量计算的值冗余存一份（如课程人数），读取时直接拿不用实时算',
          'LEFT JOIN 铁律口诀：主表不动、子表先聚；一对多不直接连、先分组再 LEFT JOIN；求谁就按谁去 GROUP，绝不让明细行翻倍',
          '错误做法：A JOIN B JOIN C 再 GROUP BY A——一条订单 10 条评价，金额会被乘 10',
          '正确做法：多的一方先各自 GROUP BY 聚合成「每个主键一行」的临时表，再塞进 LEFT JOIN (SELECT 外键, 聚合函数() FROM 表 GROUP BY 外键) AS 别名，配合 IFNULL 补零',
          '驱动表选最上层的维度表（user / teacher / course）；维度补零用 LEFT（新讲师没销量也显示 0），精确求交用 JOIN',
          'InnoDB 是 MySQL 默认存储引擎，支持事务'
        ]
      }
    ]
  },

  redis: {
    intro: '在 SQL 之外补上 NoSQL 的视角：内存键值存储的取舍与边界。命令、缓存三兄弟、分布式锁、持久化、主从哨兵——把常踩的坑一次踩完。',
    sections: [
      {
        h: 'SQL vs NoSQL',
        list: [
          '数据结构：结构化 / 非结构化（键值等）',
          '数据关联：关联 / 无关联',
          '查询方式：SQL / 非 SQL',
          '事务特性：ACID / BASE',
          '存储方式：磁盘 / 内存',
          '扩展性：垂直 / 水平（分片集群，1T 数据拆成多片）'
        ]
      },
      {
        h: '为什么快',
        p: ['Redis 是键值型 NoSQL，value 支持多种数据结构。基于内存 + IO 多路复用，命令单线程执行（一项一项做、没有内部多线程抢锁），低延迟速度快；定期写磁盘做持久化；支持主从集群、分片集群；多编程语言客户端。使用场景：缓存、验证码与登录状态、计数器、排行榜、分布式锁。', '书桌与图书馆的比喻：MySQL 是图书馆（书在硬盘），Redis 是书桌（常用的书放手边）——经常看、很少改的数据，第一次从 MySQL 取，之后都从书桌拿。'],
        list: [
          '命令不区分大小写、按空格拆分（字符不能带空格）',
          'key 命名规范「业务:用途:编号」（如 shop:user:1），尽量短、尽量小写，图形化界面自动分层',
          'SET / GET 设取值；DEL 删除（返回删除个数）；EXISTS 是否存在（可传多个返回个数）；TYPE 查类型',
          'EXPIRE key 秒 设置过期；TTL 查询：-1 永久、-2 已过期或不存在；PERSIST 转永久（重新 SET 同名 key 会清掉过期时间）',
          'KEYS * 会阻塞，生产用 SCAN 游标分批查：一批 count 条，返回新游标，游标为 0 结束',
          '默认 16 个库：SELECT 1 切换（默认 0）、FLUSHDB 清当前库、FLUSHALL 全清、DBSIZE 看键数'
        ]
      },
      {
        h: '数据类型与典型场景',
        list: [
          'String：SETNX 不存在才设、INCR / INCRBY 自增、APPEND、STRLEN——计数器、验证码',
          'List：LPUSH / RPUSH 头尾插入、LPOP / RPOP 头尾弹出、LRANGE 范围查、BLPOP / BRPOP 阻塞弹出——排队',
          'Set：SADD / SREM / SMEMBERS、SISMEMBER、SPOP 随机弹、SDIFF / SINTER / SUNION（及 STORE 版）——点赞、关注、抽奖',
          'Hash：HSET / HGET / HMGET / HGETALL、HINCRBY——需要整体展示的一组字段',
          'ZSet：ZADD / ZINCRBY、ZRANK / ZREVRANK 排名、ZRANGE 及 BYSCORE、ZCOUNT 区间计数、ZPOPMIN / ZPOPMAX——排行榜',
          'Bitmap（本质 String）：SETBIT / GETBIT / BITCOUNT / BITPOS——签到',
          'HyperLogLog：PFADD / PFCOUNT / PFMERGE——基数估算（PV / UV），不存原始数据、有误差但极省内存'
        ]
      },
      {
        h: 'Java 客户端',
        list: [
          'Jedis / Lettuce 两个客户端',
          'RedisTemplate 注入即用：先 opsForValue / opsForList… 选类型再操作；默认序列化乱码，要自定义 Redis Bean 配置序列化 / 反序列化',
          'StringRedisTemplate + JSON：key、value 都是 String，只存内容不存类名'
        ]
      },
      {
        h: '登录为什么用 Redis',
        p: 'Session 有单机限制：负载均衡下多台服务器不共享，用户下次请求打到另一台就丢了；应用重启 JVM 清空、全员重新登录；超时清理还得自己写定时任务。JWT 又不能主动失效——没过期前退出登录、改密码、踢人下线都无效，也无法延长登录。所以 JWT + Redis：本身无状态不用存，引入 Redis 专门补「主动注销、单点登录、refreshToken 管理」这块短板。',
        list: [
          '验证码：SET k v NX EX 60（存过就提示）；校验 GET 比对后 DEL',
          '注册 / 登录：查不到账户自动注册，SET k:token json NX 3600，之后 GET 转对象返回',
          '自动续登录：两个拦截器——有 token 就续 Redis，无 token 401',
          '单点登录：新登录生成新设备 id 放 Redis，删旧 token 与旧设备 id，用设备 id 判断是否在线，续期时一起续'
        ]
      },
      {
        h: '缓存三兄弟',
        p: ['缓存：经常读、很少改的数据转 JSON 放 Redis，除第一次外全部命中；设置过期时间兜底；改数据时删缓存防不一致。', '穿透：一直请求不存在的字段，缓存永远不命中、每次都打 SQL——把空值也写进 Redis（过期两分钟），最多两分钟穿透一次。雪崩：大批数据同时过期——过期时间加随机数（30 分钟 + 0~5 分钟）错开、主从哨兵保高可用、服务层限流降级熔断保数据库、上线前预热。击穿：单个热点键过期瞬间，大量请求同时直奔 SQL——互斥锁（抢到锁的查库回填，没抢到的等一会再读缓存，数据一致但有人等）或逻辑过期（键永不过期、JSON 里带过期时间，超时就抢锁开新线程刷新、期间先返回旧值，都不用等但拿到的是短暂旧数据）。'],
      },
      {
        h: '超卖与锁',
        p: '超卖：卖出去的比库存多——查、判断、扣是三步，同一时间多个请求都能挤进来。悲观锁认为一定出问题：先加锁再查判扣，一次进一个、其他排队。乐观锁认为一般不出问题：不加锁，UPDATE 语句带 stock > 0 条件，按返回的影响行数判断成败（0 失败、1 成功），不用排队。',
        list: [
          '分布式锁是跨 JVM、跨机器、跨服务的互斥：单机 synchronized 一人一单没问题，多台服务器各锁各的、一人一服务器一单',
          'Redis 的 SET lock NX EX 10：谁返回 OK 谁抢到；10 秒后自动过期防死锁',
          '误删问题：业务超时没执行完，会删掉别人正在用的锁——value 存 uuid + 线程名，判断是自己的才删',
          '判断 + 删除是两步、仍有并发窗口：用 Lua 脚本合成一步原子执行（执行期间不插队）',
          'Redisson：常用第三方库，getLock / tryLock / unlock；看门狗默认 30 秒、每 10 秒自动续到 30 秒'
        ]
      },
      {
        h: '持久化',
        list: [
          'RDB 快照：SAVE 会卡、BGSAVE 开后台线程（自动触发即此）；规则如「1 小时至少改 1 次」「5 分钟 100 次」「1 分钟 1 万次」；两次快照间断电丢数据；文件小、恢复快',
          'AOF 追加写命令：appendonly yes 开启（默认关）；appendfsync：always 每条 / everysec 每秒（默认）/ no 交给系统；最多丢 1 秒；文件超 64MB 自动重写（BGREWRITEAOF），改了又改的内容合并',
          '混合持久化（默认开）：RDB 打头、AOF 追尾——恢复先读 RDB 再重放 AOF，兼顾文件小与丢失少',
          '选型：纯缓存开 RDB；不想丢数据开 AOF 或混合',
          '大 key 删除用 UNLINK：立刻返回、后台删'
        ]
      },
      {
        h: '原理与高可用',
        list: [
          '单线程 + IO 多路复用：一个线程照看多路连接，命令排队执行；复杂命令（KEYS *）执行时其他命令都得等',
          '过期删除：惰性删除（访问时才查删）+ 定期删除（每 10 秒抽 20 个，过期超一成就删并再抽，单轮不超 25ms）',
          '内存淘汰：maxmemory 0 表示不设限（默认）；策略 noeviction（默认，写报错）、allkeys-lru / volatile-lru（最久没用）、allkeys-lfu / volatile-lfu（用得最少）、random、volatile-ttl（最快过期）',
          '主从复制：一主写、多从复制读；第一次全量同步（RDB）、之后增量',
          '哨兵：至少 3 个（2 个挂 1 个选不出领头）；每秒 PING 所有节点，主 5 秒不回先「主观下线」，再问其他哨兵确认「客观下线」（可能只是网络问题）；得票过半者为领头哨兵，把优先级高的从节点提成主、通知程序——Java 端连的是三个哨兵、不是 Redis',
          '事务：MULTI 排队、EXEC 执行、DISCARD 放弃；出错不回滚、正确的照样执行——要原子用 Lua（EVAL，执行期间不插队）',
          '最佳实践：每个 key 都加过期时间；多次 set 用 Pipeline（一个连接连发；mset 只能 set；不保证不被插队，最好分批发）'
        ]
      }
    ]
  },

  spring: {
    intro: '以 IoC 容器装配对象，从 XML 命名空间开始理解控制反转；AOP 用动态代理把日志、事务从业务里剥离；MVC 则是 DispatcherServlet 的一次反射分派。',
    sections: [
      {
        h: 'IoC 与 DI',
        p: ['IoC 控制反转：把对象的创建、销毁、依赖注入的控制权，从我们自己 new，交给 Spring IoC 容器。可以用 XML 配置或注解描述 Bean 的创建方式、属性与依赖，容器读取后帮我们实例化并管理——XML 想被读取，先声明对应命名空间。DI 依赖注入是 IoC 的实现手段：对象的字段需要其他 Bean 时，容器在实例化时自动注入（构造器注入或 setter 注入），不用手动 new、手动赋值。', 'Bean 生命周期：创建对象 → 执行构造方法 → 属性注入 → 执行初始化后方法 → 使用 Bean → 关闭销毁容器 → 执行销毁方法。原理是 XML / 注解读取后，反射创建并赋值；properties 文件加命名空间后，value 用占位符引用。']
      },
      {
        h: '常用注解速查',
        list: [
          '注册：@Component 通用组件；@Service 业务层、@Repository 持久层、@Controller 控制器——三层的 @Component 特化；@RestController = @Controller + @ResponseBody',
          '@Bean 写在配置类方法上，把返回对象注册为 Bean；@Configuration 标记配置类替代 XML；@ComponentScan 指定扫描包；@Import 导入其他配置类 / Bean',
          '@Scope 作用域：singleton / prototype / request / session；@Lazy 延迟初始化单例',
          '注入：@Autowired 按类型（字段 / 构造器 / setter 都行）；@Qualifier("beanName") 配合按名选；@Primary 多个同类型时的默认；@Value("${xxx}") 读配置文件属性；@Resource JSR 规范、优先按名'
        ]
      },
      {
        h: 'AOP 与三种设计模式',
        p: 'AOP 通过 XML 或注解定义切面，切入点规则匹配目标方法，由动态代理执行通知逻辑——不改目标源码，业务无侵入，把日志、权限、事务这类横切逻辑和主逻辑解耦。',
        list: [
          '代理模式：IoC 容器反射实例化、初始化、管理 Bean；Bean 初始化完成后，自动代理创建器（AnnotationAwareAspectJAutoProxyCreator，本质是 BeanPostProcessor）做切点匹配，命中就动态生成代理对象，内部持有目标 Bean 引用；后续调用被代理拦截、执行切面通知链完成增强',
          '适配器模式：包装各种通知 Advice，统一对外接口——实现目标接口、内部持有被适配对象，把不兼容的两套接口接在一起',
          '责任链模式：多个拦截器链式执行。Spring 用「调度类维护处理器集合 + 游标」的集合变种，而非经典「每个处理器持有下一个引用」的链表版',
          '通知注解：@Aspect 标记切面、@Pointcut 定义切入点；@Before 前置 / @AfterReturning 正常返回后 / @AfterThrowing 异常 / @After 最终（finally）/ @Around 环绕（最强，可控是否执行目标方法）'
        ]
      },
      {
        h: '事务',
        p: '@Transactional 声明式事务，AOP 实现，只对 public 方法生效。事务管理员管理多个事务协调员、视为一个整体；传播行为决定协调员对管理员状态的响应：有事务时加入 / 新建 / 报错，无事务时新建 / 不创建 / 报错。转账记录无论成功失败都写入流水方法。'
      },
      {
        h: 'SpringMVC',
        p: '基于 Servlet API：DispatcherServlet 本身是 HttpServlet。启动时解析 Controller 上的 @RequestMapping 系注解，把「请求路径 + HTTP 方法」与 Java 方法建立映射；请求进来由 DispatcherServlet 统一分发，通过映射反射调用对应方法。',
        list: [
          '取参数：@RequestParam（?id=1）、@PathVariable（/user/{id}）、@RequestBody（请求体 JSON 配 Jackson 反序列化）、@RequestHeader、@CookieValue、@RequestPart 文件上传、@ModelAttribute 表单绑定、@SessionAttribute',
          '响应：@ResponseBody 返回值直接进响应体（JSON）；@ResponseStatus 指定状态码；@CrossOrigin 跨域',
          '映射：@RequestMapping 通用（类 + 方法），@GetMapping / @PostMapping / @PutMapping / @DeleteMapping / @PatchMapping',
          '全局异常：@ControllerAdvice 标记全局增强类，类内 @ExceptionHandler(异常.class) 指定捕获——业务异常、参数异常、系统异常、Exception 兜底分开处理、统一返回，免得每个 Controller 写 try-catch',
          '@InitBinder 自定义参数绑定；@Valid 开 JSR303 校验（配 @NotBlank / @NotNull）',
          '过滤器是 Tomcat 原生组件、在 Servlet 外层、强制所有请求都走；拦截器是 MVC 自己的、在 Servlet 内部 Controller 前后、可指定路径，配置写在 config 下',
          '分层链路：前端 → ReqDTO → Controller → Service → Mapper → Entity（查库）→ Service 组装 → VO → Controller 返回前端'
        ]
      }
    ]
  },

  springboot: {
    intro: '起步依赖 + 自动配置：从空工程到 java -jar 只差一条命令。记配置、整 MyBatis、上 MyBatisPlus 与 Lombok，四步接管整个后端。',
    sections: [
      {
        h: '简化开发',
        list: [
          'pom.xml 用起步依赖（starter）把对应场景的依赖一次配齐，配置大幅简化',
          'mvn package 打包后，java -jar xxx.jar 直接启动，无需外部容器'
        ]
      },
      {
        h: '读取配置变量',
        p: 'resources 文件夹下的 application 配置文件自动读取。实体类 @Component + @ConfigurationProperties(prefix = "对应一级配置前缀") 把一组配置映射成对象，注入即用。'
      },
      {
        h: '整合 MyBatis / MyBatisPlus / Lombok',
        list: [
          '整合 MyBatis：DTO / Mapper 接口标 @Mapper，容器自动代理实现',
          'MyBatisPlus：Mapper 继承 BaseMapper 自动实现对应 CRUD',
          '分页功能靠拦截器实现：在 config 下注册 MP 的拦截器并加入分页拦截器',
          'Lombok：@Data 自动生成 domain 字段的 getter / setter 等——数据库映射类、传参类一行搞定'
        ]
      }
    ]
  }
}