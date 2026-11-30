export interface TechTerm {
  /** 标准标签名，入库值 */
  name: string
  aliases: string[]
  category: string
}

function isAscii(value: string): boolean {
  return [...value].every((char) => char.charCodeAt(0) < 128)
}

export const TECH_TERMS: TechTerm[] = [
  // 语言
  { name: 'Java', aliases: ['java'], category: '语言' },
  { name: 'Python', aliases: ['python'], category: '语言' },
  { name: 'Go', aliases: ['go', 'golang'], category: '语言' },
  { name: 'C++', aliases: ['c++', 'cpp'], category: '语言' },
  { name: 'C#', aliases: ['c#'], category: '语言' },
  { name: 'JavaScript', aliases: ['javascript', 'js'], category: '语言' },
  { name: 'TypeScript', aliases: ['typescript', 'ts'], category: '语言' },
  { name: 'Rust', aliases: ['rust'], category: '语言' },
  { name: 'Kotlin', aliases: ['kotlin'], category: '语言' },
  { name: 'Swift', aliases: ['swift'], category: '语言' },
  { name: 'PHP', aliases: ['php'], category: '语言' },
  { name: 'Shell', aliases: ['shell', 'bash'], category: '语言' },
  // 后端框架
  { name: 'Spring Boot', aliases: ['spring boot', 'springboot', 'spring-boot'], category: '后端框架' },
  { name: 'Spring Cloud', aliases: ['spring cloud', 'springcloud', 'spring-cloud'], category: '后端框架' },
  { name: 'Spring MVC', aliases: ['spring mvc', 'springmvc', 'spring-mvc'], category: '后端框架' },
  { name: 'Spring', aliases: ['spring'], category: '后端框架' },
  { name: 'MyBatis-Plus', aliases: ['mybatis-plus', 'mybatisplus'], category: '后端框架' },
  { name: 'MyBatis', aliases: ['mybatis'], category: '后端框架' },
  { name: 'Django', aliases: ['django'], category: '后端框架' },
  { name: 'Flask', aliases: ['flask'], category: '后端框架' },
  { name: 'FastAPI', aliases: ['fastapi'], category: '后端框架' },
  { name: 'Gin', aliases: ['gin'], category: '后端框架' },
  { name: 'Express', aliases: ['express'], category: '后端框架' },
  { name: 'NestJS', aliases: ['nestjs', 'nest.js'], category: '后端框架' },
  { name: 'gRPC', aliases: ['grpc'], category: '后端框架' },
  { name: 'Dubbo', aliases: ['dubbo'], category: '后端框架' },
  { name: 'Netty', aliases: ['netty'], category: '后端框架' },
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node'], category: '后端框架' },
  // 数据库与存储
  { name: 'MySQL', aliases: ['mysql'], category: '数据库与存储' },
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres'], category: '数据库与存储' },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo'], category: '数据库与存储' },
  { name: 'Redis', aliases: ['redis'], category: '数据库与存储' },
  { name: 'Elasticsearch', aliases: ['elasticsearch', 'es'], category: '数据库与存储' },
  { name: 'ClickHouse', aliases: ['clickhouse'], category: '数据库与存储' },
  { name: 'TiDB', aliases: ['tidb'], category: '数据库与存储' },
  { name: 'Oracle', aliases: ['oracle'], category: '数据库与存储' },
  { name: 'SQLite', aliases: ['sqlite'], category: '数据库与存储' },
  { name: 'HBase', aliases: ['hbase'], category: '数据库与存储' },
  { name: 'SQL', aliases: ['sql'], category: '数据库与存储' },
  // 中间件与服务
  { name: 'Kafka', aliases: ['kafka'], category: '中间件与服务' },
  { name: 'RabbitMQ', aliases: ['rabbitmq'], category: '中间件与服务' },
  { name: 'RocketMQ', aliases: ['rocketmq'], category: '中间件与服务' },
  { name: 'Zookeeper', aliases: ['zookeeper', 'zk'], category: '中间件与服务' },
  { name: 'Nginx', aliases: ['nginx'], category: '中间件与服务' },
  { name: 'Tomcat', aliases: ['tomcat'], category: '中间件与服务' },
  { name: '消息队列', aliases: ['消息队列', 'mq'], category: '中间件与服务' },
  // 前端
  { name: 'React Native', aliases: ['react native', 'reactnative', 'react-native'], category: '前端' },
  { name: 'React', aliases: ['react'], category: '前端' },
  { name: 'Vue', aliases: ['vue', 'vue.js', 'vue3', 'vue2'], category: '前端' },
  { name: 'Angular', aliases: ['angular', 'angularjs'], category: '前端' },
  { name: 'Next.js', aliases: ['next.js', 'nextjs'], category: '前端' },
  { name: 'Webpack', aliases: ['webpack'], category: '前端' },
  { name: 'Vite', aliases: ['vite'], category: '前端' },
  { name: 'HTML', aliases: ['html', 'html5', 'h5'], category: '前端' },
  { name: 'CSS', aliases: ['css'], category: '前端' },
  { name: 'Tailwind CSS', aliases: ['tailwind css', 'tailwindcss', 'tailwind'], category: '前端' },
  { name: 'Electron', aliases: ['electron'], category: '前端' },
  { name: '小程序', aliases: ['微信小程序', '支付宝小程序', '小程序'], category: '前端' },
  // 运维与云
  { name: 'Docker', aliases: ['docker'], category: '运维与云' },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'], category: '运维与云' },
  { name: 'Linux', aliases: ['linux', 'ubuntu', 'centos'], category: '运维与云' },
  { name: 'Jenkins', aliases: ['jenkins'], category: '运维与云' },
  { name: 'CI/CD', aliases: ['ci/cd', 'cicd'], category: '运维与云' },
  { name: 'Git', aliases: ['git'], category: '运维与云' },
  { name: 'GitHub', aliases: ['github'], category: '运维与云' },
  { name: 'Prometheus', aliases: ['prometheus'], category: '运维与云' },
  { name: 'Grafana', aliases: ['grafana'], category: '运维与云' },
  { name: 'Terraform', aliases: ['terraform'], category: '运维与云' },
  { name: '阿里云', aliases: ['阿里云'], category: '运维与云' },
  { name: 'AWS', aliases: ['aws'], category: '运维与云' },
  // 数据与 AI
  { name: 'Hadoop', aliases: ['hadoop'], category: '数据与AI' },
  { name: 'Spark', aliases: ['spark'], category: '数据与AI' },
  { name: 'Flink', aliases: ['flink'], category: '数据与AI' },
  { name: 'Hive', aliases: ['hive'], category: '数据与AI' },
  { name: 'pandas', aliases: ['pandas'], category: '数据与AI' },
  { name: 'NumPy', aliases: ['numpy'], category: '数据与AI' },
  { name: 'PyTorch', aliases: ['pytorch'], category: '数据与AI' },
  { name: 'TensorFlow', aliases: ['tensorflow'], category: '数据与AI' },
  { name: '机器学习', aliases: ['机器学习'], category: '数据与AI' },
  { name: '深度学习', aliases: ['深度学习'], category: '数据与AI' },
  // 计算机基础
  { name: '数据结构', aliases: ['数据结构'], category: '计算机基础' },
  { name: '算法', aliases: ['算法'], category: '计算机基础' },
  { name: '计算机网络', aliases: ['计算机网络', '网络协议'], category: '计算机基础' },
  { name: '操作系统', aliases: ['操作系统'], category: '计算机基础' },
  { name: '设计模式', aliases: ['设计模式'], category: '计算机基础' },
  { name: '分布式系统', aliases: ['分布式'], category: '计算机基础' },
  { name: '高并发', aliases: ['高并发'], category: '计算机基础' },
  { name: '微服务', aliases: ['微服务'], category: '计算机基础' },
]

export const CITY_NAMES = [
  '北京', '上海', '广州', '深圳', '杭州', '成都', '南京', '武汉', '西安', '苏州',
  '天津', '重庆', '长沙', '青岛', '厦门', '合肥', '郑州', '大连', '宁波', '佛山',
  '东莞', '珠海', '无锡', '昆明', '贵阳', '南昌', '太原', '石家庄', '哈尔滨', '长春',
  '沈阳', '兰州', '海口', '三亚', '福州', '济南', '温州',
]

interface CompiledTerm {
  name: string
  patterns: RegExp[]
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function compile(alias: string): RegExp {
  const body = escapeRegExp(alias)
  // 英文别名两侧要求非字母数字，否则 Java 会命中 JavaScript、Go 会命中 GitHub；
  // 字母数字边界而非 \b，才能正确匹配 C++、Node.js 这类带符号的写法
  const pattern = isAscii(alias) ? `(?<![a-z0-9])${body}(?![a-z0-9])` : body
  return new RegExp(pattern, 'gi')
}

const COMPILED: CompiledTerm[] = TECH_TERMS.map((term) => ({
  name: term.name,
  patterns: term.aliases.map(compile),
}))

/**
 * 命中范围被另一个更长标签完整包含时丢弃短标签，
 * 避免 "Spring Boot" 同时产出 Spring Boot 与 Spring 两个标签。
 */
export function matchTechTags(text: string): string[] {
  const lower = text.toLowerCase()
  const hits: { name: string; start: number; end: number }[] = []
  for (const term of COMPILED) {
    for (const pattern of term.patterns) {
      for (const match of lower.matchAll(pattern)) {
        if (match.index === undefined) continue
        hits.push({ name: term.name, start: match.index, end: match.index + match[0].length })
        break
      }
    }
  }
  const kept = hits.filter(
    (hit) =>
      !hits.some(
        (other) =>
          other.name !== hit.name &&
          other.start <= hit.start &&
          other.end >= hit.end &&
          other.end - other.start > hit.end - hit.start,
      ),
  )
  const names: string[] = []
  for (const hit of kept.sort((a, b) => a.start - b.start)) {
    if (!names.includes(hit.name)) names.push(hit.name)
  }
  return names
}

/** 供"未识别到技术栈"时手动挑选，按词典顺序 */
export const ALL_TAG_NAMES: string[] = TECH_TERMS.map((term) => term.name)

/** 手动挑选时的默认推荐，避免用户面对上百个标签 */
export const COMMON_TAGS: string[] = [
  'Java',
  'Python',
  'Go',
  'C++',
  'React',
  'Vue',
  'Spring Boot',
  'MySQL',
  'Redis',
  'Docker',
]

/** 手动补标签时的候选：有关键词按关键词筛，没有则给常用推荐 */
export function suggestTags(filter: string, selected: string[]): string[] {
  const keyword = filter.trim().toLowerCase()
  const pool = keyword
    ? ALL_TAG_NAMES.filter((name) => name.toLowerCase().includes(keyword))
    : COMMON_TAGS
  return pool.filter((name) => !selected.includes(name)).slice(0, 12)
}
