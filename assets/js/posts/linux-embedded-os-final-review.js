/* 文章模块：Linux 嵌入式操作系统基础期末复习笔记 */
window.POSTS = window.POSTS || [];
window.POSTS.push(
{
    slug: 'linux-embedded-os-final-review',
    title: 'Linux 嵌入式操作系统基础期末复习笔记：启动、进程、内存与驱动',
    title_en: 'Embedded Linux Fundamentals Final Review: Boot, Processes, Memory and Drivers',
    desc: '按「系统组成 → 启动流程 → 进程管理 → 内存管理 → 文件系统 → 中断与驱动 → 交叉编译」的主线梳理嵌入式 Linux 的核心概念、关键数据与命令，配 8 张结构图/流程图，最后附 8 道期末练习题及解析。',
    desc_en: 'Embedded Linux review covering system composition, boot flow, process and memory management, file systems, interrupts and drivers, cross-compilation, with 8 diagrams and 8 practice problems with solutions.',
    major: '工科',
    category: 'Linux',
    tags: ['Linux', '嵌入式', '操作系统', '期末复习'],
    date: '2026-11-30',
    minutes: 32,
    content: `
<p>嵌入式 Linux 的考试重点不在背命令，而在<strong>把"从上电到应用跑起来"这条链路讲清楚</strong>：Bootloader 做了什么、内核怎么初始化、进程和内存怎么管、文件系统怎么挂、驱动怎么和硬件对接。计算题通常落在页表、地址空间和调度参数上，简答题则集中在启动流程、进程状态、中断上下半部。这篇笔记按启动顺序组织，最后附 8 道练习题。</p>

<h2>一、嵌入式 Linux 的四层结构</h2>
<p>一套能跑的嵌入式 Linux 由四层组成：最底层是硬件，之上是 Bootloader，再往上是内核，最上面是根文件系统与应用程序。四层缺一不可，任何一层配置错误都表现为"起不来"。</p>

<figure>
<svg viewBox="0 0 760 330" role="img" aria-label="嵌入式 Linux 四层结构图">
  <rect x="90" y="26" width="580" height="56" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="380" y="50" font-size="13.5" font-weight="700" fill="var(--accent)" text-anchor="middle">应用程序</text>
  <text x="380" y="70" font-size="11" fill="var(--text-2)" text-anchor="middle">业务进程、守护进程、脚本、Qt / Web 服务</text>

  <rect x="90" y="94" width="580" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="118" font-size="13.5" font-weight="700" fill="var(--text)" text-anchor="middle">根文件系统 rootfs</text>
  <text x="380" y="140" font-size="11" fill="var(--text-2)" text-anchor="middle">/bin /sbin /etc /dev /proc /sys /lib /usr　—　BusyBox、glibc、配置文件</text>

  <rect x="90" y="168" width="580" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="192" font-size="13.5" font-weight="700" fill="var(--text)" text-anchor="middle">Linux 内核</text>
  <text x="380" y="214" font-size="11" fill="var(--text-2)" text-anchor="middle">进程调度、内存管理、VFS、网络协议栈、设备驱动</text>

  <rect x="90" y="242" width="580" height="56" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="266" font-size="13.5" font-weight="700" fill="var(--text)" text-anchor="middle">Bootloader（U-Boot）</text>
  <text x="380" y="286" font-size="11" fill="var(--text-2)" text-anchor="middle">初始化 DRAM、加载内核与设备树、传递启动参数</text>

  <rect x="90" y="310" width="580" height="0" fill="none"/>
  <text x="380" y="322" font-size="11.5" fill="var(--muted)" text-anchor="middle">硬件：CPU / DRAM / NAND / eMMC / 网卡 / 串口 / GPIO</text>
</svg>
<figcaption>图 1　嵌入式 Linux 四层结构：Bootloader 负责"把内核搬进内存并交权"，内核负责"管资源"，根文件系统提供"运行环境"。</figcaption>
</figure>

<h2>二、启动流程：从上电到第一个进程</h2>
<p>这是必考简答题。以 ARM 平台为例，启动分六个阶段，每个阶段的目标都很明确：</p>
<ol>
<li><strong>上电复位 / BootROM</strong>：CPU 从固化 ROM 的固定地址取指令，根据启动引脚选择启动介质（NAND、eMMC、SD 卡、SPI Flash）；</li>
<li><strong>SPL / 一级 Bootloader</strong>：在片内 SRAM 中运行，初始化时钟和 DRAM 控制器，把完整的 U-Boot 搬到 DRAM；</li>
<li><strong>U-Boot</strong>：初始化串口、网卡、存储，读取环境变量，加载内核镜像（zImage/Image）和设备树（.dtb），把启动参数（bootargs）放进内存，最后跳转到内核入口；</li>
<li><strong>内核解压与初始化</strong>：自解压、建立页表、初始化内存管理、调度器、中断控制器、驱动模型，解析设备树并匹配驱动；</li>
<li><strong>挂载根文件系统</strong>：按 bootargs 中的 root= 参数挂载 eMMC/NAND/NFS 上的 rootfs，找不到就 panic；</li>
<li><strong>init 进程</strong>：内核启动 1 号进程（systemd、BusyBox init 或自定义 init），读取 /etc/inittab 或 unit 配置，拉起各服务，最后进入用户应用。</li>
</ol>

<figure>
<svg viewBox="0 0 760 260" role="img" aria-label="嵌入式 Linux 启动流程示意图">
  <g text-anchor="middle">
    <rect x="16" y="64" width="112" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="72" y="88" font-size="11.5" font-weight="700" fill="var(--text)">① 上电</text>
    <text x="72" y="108" font-size="10.5" fill="var(--muted)">BootROM</text>

    <rect x="144" y="64" width="112" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="200" y="88" font-size="11.5" font-weight="700" fill="var(--text)">② SPL</text>
    <text x="200" y="108" font-size="10.5" fill="var(--muted)">初始化 DRAM</text>

    <rect x="272" y="64" width="112" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="328" y="88" font-size="11.5" font-weight="700" fill="var(--text)">③ U-Boot</text>
    <text x="328" y="108" font-size="10.5" fill="var(--muted)">加载内核 + dtb</text>

    <rect x="400" y="64" width="112" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="456" y="88" font-size="11.5" font-weight="700" fill="var(--text)">④ 内核</text>
    <text x="456" y="108" font-size="10.5" fill="var(--muted)">初始化子系统</text>

    <rect x="528" y="64" width="102" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="579" y="88" font-size="11.5" font-weight="700" fill="var(--text)">⑤ 挂 rootfs</text>
    <text x="579" y="108" font-size="10.5" fill="var(--muted)">ext4 / ubifs</text>

    <rect x="646" y="64" width="98" height="62" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="695" y="88" font-size="11.5" font-weight="700" fill="var(--text)">⑥ init</text>
    <text x="695" y="108" font-size="10.5" fill="var(--muted)">1 号进程</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.8" fill="none">
    <line x1="128" y1="95" x2="140" y2="95"/><path d="M140 95 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="256" y1="95" x2="268" y2="95"/><path d="M268 95 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="384" y1="95" x2="396" y2="95"/><path d="M396 95 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="512" y1="95" x2="524" y2="95"/><path d="M524 95 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="630" y1="95" x2="642" y2="95"/><path d="M642 95 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <g font-size="10.5" fill="var(--muted)" text-anchor="middle">
    <text x="72" y="150">片内 ROM</text>
    <text x="200" y="150">片内 SRAM</text>
    <text x="328" y="150">DRAM</text>
    <text x="456" y="150">DRAM</text>
    <text x="579" y="150">eMMC / NAND</text>
    <text x="695" y="150">用户态</text>
  </g>
  <text x="380" y="192" font-size="11.5" fill="var(--muted)" text-anchor="middle">启动时间优化重点：裁剪 U-Boot 延时、缩小内核镜像、并行初始化驱动、精简 rootfs、延迟启动非关键服务</text>
  <text x="380" y="216" font-size="11.5" fill="var(--muted)" text-anchor="middle">常见故障：卡在 U-Boot 多为 DRAM/存储配置错误；内核 panic 多为 root= 参数或文件系统不匹配</text>
  <text x="380" y="240" font-size="11.5" fill="var(--muted)" text-anchor="middle">bootargs 典型内容：console=ttyS0,115200 root=/dev/mmcblk0p2 rootfstype=ext4 rw</text>
</svg>
<figcaption>图 2　启动六阶段：BootROM → SPL → U-Boot → 内核 → 挂载 rootfs → init；每一阶段都把控制权交给下一阶段。</figcaption>
</figure>

<h2>三、进程管理</h2>
<p>进程是资源分配的基本单位，线程是调度的基本单位。Linux 用 <strong>task_struct</strong>（进程控制块 PCB）描述进程，里面保存 PID、状态、页表指针、打开的文件、信号、调度信息等。创建进程用 fork（复制父进程）+ exec（加载新程序），这叫做"fork-exec 模型"。</p>

<figure>
<svg viewBox="0 0 760 330" role="img" aria-label="Linux 进程状态转换图">
  <g text-anchor="middle" font-size="11.5">
    <rect x="40" y="130" width="100" height="44" rx="22" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="90" y="157" fill="var(--text)">创建</text>

    <rect x="200" y="60" width="110" height="44" rx="10" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="255" y="87" fill="var(--text)">就绪 TASK_RUNNING</text>

    <rect x="380" y="130" width="100" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent)"/>
    <text x="430" y="157" fill="var(--accent)">运行</text>

    <rect x="200" y="220" width="130" height="44" rx="10" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="265" y="247" fill="var(--text)">阻塞（睡眠）</text>

    <rect x="560" y="130" width="100" height="44" rx="10" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="610" y="157" fill="var(--text)">退出</text>

    <rect x="560" y="230" width="120" height="44" rx="10" fill="var(--bg-soft)" stroke="#d97706"/>
    <text x="620" y="257" fill="#d97706">僵尸 ZOMBIE</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.6" fill="none">
    <line x1="140" y1="146" x2="196" y2="100"/><path d="M196 100 l-10 -2 4 8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="310" y1="82" x2="376" y2="130"/><path d="M376 130 l-9 -5 1 9 Z" fill="var(--accent)" stroke="none"/>
    <line x1="380" y1="160" x2="312" y2="230"/><path d="M312 230 l9 -5 -1 9 Z" fill="var(--accent)" stroke="none"/>
    <line x1="200" y1="240" x2="120" y2="170"/><path d="M120 170 l9 5 -1 -9 Z" fill="var(--accent)" stroke="none"/>
    <line x1="480" y1="152" x2="556" y2="152"/><path d="M556 152 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="610" y1="174" x2="618" y2="226"/><path d="M618 226 l-5 -9 8 2 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <g font-size="10" fill="var(--muted)">
    <text x="168" y="132" text-anchor="middle">fork</text>
    <text x="348" y="98" text-anchor="middle">调度</text>
    <text x="350" y="212" text-anchor="middle">等待 I/O</text>
    <text x="150" y="220" text-anchor="middle">事件完成</text>
    <text x="518" y="144" text-anchor="middle">exit</text>
    <text x="640" y="192" text-anchor="middle">父进程 wait</text>
  </g>
  <text x="380" y="310" font-size="11.5" fill="var(--muted)" text-anchor="middle">僵尸：子进程已退出但父进程未 wait，task_struct 残留；孤儿：父进程先退出，由 init/systemd 收养</text>
</svg>
<figcaption>图 3　进程状态转换：创建 → 就绪 → 运行 ⇄ 阻塞 → 退出；退出后未被回收就成为僵尸进程。</figcaption>
</figure>

<h3>3.1 fork 与 exec</h3>
<div class="formula">pid_t pid = fork();<br>父进程返回子进程 PID（&gt; 0）<br>子进程返回 0<br>失败返回 −1</div>
<p>fork 采用<strong>写时复制（COW）</strong>：父子进程最初共享同一份物理页，只有一方写入时才复制。这样 fork 的开销很小，exec 又能立刻替换地址空间。子进程退出后，父进程必须调用 wait/waitpid 回收，否则残留僵尸。</p>

<h3>3.2 调度</h3>
<p>普通进程使用 <strong>CFS（完全公平调度）</strong>，以虚拟运行时间 vruntime 为排序依据，nice 值范围 −20~19，nice 越小优先级越高、权重越大。实时进程使用 SCHED_FIFO / SCHED_RR，优先级 1~99，永远高于普通进程。</p>
<div class="formula">CFS 时间片 ≈ 调度周期 × (进程权重 / 就绪队列总权重)<br>nice = 0 的权重为 1024；nice 每降低 1，权重约增加 25%<br>查看：ps -eo pid,ni,pri,cmd　调整：nice -n 5 ./app　renice -n −5 -p PID</div>

<div class="table-wrap"><table>
<thead><tr><th>操作</th><th>命令</th><th>说明</th></tr></thead>
<tbody>
<tr><td>查看进程</td><td>ps aux / ps -ef</td><td>静态快照，含 PID、CPU、内存</td></tr>
<tr><td>动态监控</td><td>top / htop</td><td>实时 CPU、内存、负载</td></tr>
<tr><td>结束进程</td><td>kill -9 PID</td><td>−9 为强制杀死，先试 −15</td></tr>
<tr><td>前后台</td><td>Ctrl+Z、bg、fg、jobs</td><td>作业控制</td></tr>
<tr><td>优先级</td><td>nice、renice</td><td>调整 nice 值</td></tr>
<tr><td>进程树</td><td>pstree -p</td><td>查看父子关系</td></tr>
</tbody>
</table></div>

<h2>四、内存管理</h2>
<p>每个进程都以为自己独占 4 GB（32 位）地址空间，真正访问时才由 <strong>MMU + 页表</strong>翻译成物理地址。这种虚拟内存机制带来三个好处：进程隔离、按需分配、可以用磁盘/Flash 扩展内存。</p>

<figure>
<svg viewBox="0 0 760 360" role="img" aria-label="32 位 Linux 进程虚拟地址空间布局">
  <rect x="120" y="24" width="360" height="42" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="50" font-size="11.5" fill="var(--text)" text-anchor="middle">内核空间（3 GB ~ 4 GB）</text>

  <rect x="120" y="72" width="360" height="42" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="300" y="98" font-size="11.5" fill="var(--accent)" text-anchor="middle">栈 stack（向低地址增长）</text>

  <rect x="120" y="120" width="360" height="38" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="144" font-size="11.5" fill="var(--text)" text-anchor="middle">共享库 mmap 区</text>

  <rect x="120" y="164" width="360" height="42" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="190" font-size="11.5" fill="var(--text)" text-anchor="middle">堆 heap（向高地址增长）</text>

  <rect x="120" y="212" width="360" height="34" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="234" font-size="11.5" fill="var(--text)" text-anchor="middle">BSS（未初始化全局变量）</text>

  <rect x="120" y="252" width="360" height="34" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="274" font-size="11.5" fill="var(--text)" text-anchor="middle">数据段 data（已初始化全局变量）</text>

  <rect x="120" y="292" width="360" height="34" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="300" y="314" font-size="11.5" fill="var(--text)" text-anchor="middle">代码段 text（只读、可共享）</text>

  <g font-size="10.5" fill="var(--muted)" text-anchor="start">
    <text x="494" y="50">0xFFFFFFFF</text>
    <text x="494" y="98">0xC0000000</text>
    <text x="494" y="190">brk</text>
    <text x="494" y="314">0x08048000</text>
    <text x="494" y="342">0x00000000</text>
  </g>
  <g stroke="var(--muted)" stroke-width="1">
    <line x1="480" y1="42" x2="490" y2="42"/>
    <line x1="480" y1="90" x2="490" y2="90"/>
    <line x1="480" y1="330" x2="490" y2="330"/>
  </g>
  <text x="300" y="350" font-size="11.5" fill="var(--muted)" text-anchor="middle">32 位系统：用户空间 0~3 GB，内核空间 3~4 GB；64 位系统的布局更宽，但分段顺序一致</text>
</svg>
<figcaption>图 4　32 位进程虚拟地址空间：从低到高依次为代码段、数据段、BSS、堆、共享库、栈，最顶部是内核空间。</figcaption>
</figure>

<div class="formula">虚拟地址 = 页号 × 页大小 + 页内偏移<br>32 位、页大小 4 KB：页内偏移 12 位，页号 20 位<br>页表项数 = 2<sup>20</sup> = 1 048 576 项；每项 4 B → 单级页表占 4 MB<br>所以实际采用多级页表，ARMv7 为两级页表 + TLB 加速</div>

<p>物理内存分配用<strong>伙伴系统</strong>（按 2 的幂次管理页框）和 <strong>Slab</strong>（为内核小对象提供缓存）。用户态 malloc 小块内存走 brk 扩展堆，大块内存走 mmap 映射。访问未映射的页会触发<strong>缺页异常</strong>，内核分配物理页并建立映射；写时复制也发生在缺页异常里。</p>

<h2>五、文件系统与 VFS</h2>
<p>Linux 的核心设计之一是"<strong>一切皆文件</strong>"。VFS（虚拟文件系统）在系统调用和具体文件系统之间提供统一接口，上层只认 open/read/write，不关心底层是 ext4、ubifs 还是网络文件系统。</p>

<figure>
<svg viewBox="0 0 760 300" role="img" aria-label="VFS 虚拟文件系统层次结构">
  <rect x="100" y="24" width="560" height="46" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="380" y="52" font-size="12" fill="var(--accent)" text-anchor="middle">用户态：open / read / write / ioctl / close（系统调用）</text>

  <rect x="100" y="82" width="560" height="66" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="106" font-size="12.5" font-weight="700" fill="var(--text)" text-anchor="middle">VFS 虚拟文件系统</text>
  <text x="380" y="128" font-size="11" fill="var(--text-2)" text-anchor="middle">super_block（超级块）　inode（索引节点）　dentry（目录项）　file（打开文件）</text>

  <g text-anchor="middle" font-size="11">
    <rect x="100" y="160" width="126" height="44" rx="6" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="163" y="187" fill="var(--text)">ext4</text>
    <rect x="240" y="160" width="126" height="44" rx="6" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="303" y="187" fill="var(--text)">squashfs</text>
    <rect x="380" y="160" width="126" height="44" rx="6" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="443" y="187" fill="var(--text)">ubifs / jffs2</text>
    <rect x="520" y="160" width="140" height="44" rx="6" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="590" y="187" fill="var(--text)">tmpfs / proc / sys</text>
  </g>
  <g stroke="var(--line)" stroke-width="1.2">
    <line x1="380" y1="148" x2="163" y2="160"/>
    <line x1="380" y1="148" x2="303" y2="160"/>
    <line x1="380" y1="148" x2="443" y2="160"/>
    <line x1="380" y1="148" x2="590" y2="160"/>
  </g>

  <rect x="100" y="222" width="560" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="247" font-size="11.5" fill="var(--text-2)" text-anchor="middle">块设备层 / MTD 层　→　eMMC、NAND、NOR、SD 卡</text>
  <text x="380" y="288" font-size="11.5" fill="var(--muted)" text-anchor="middle">文件名存在 dentry 中，inode 保存权限、大小、时间戳和数据块指针；硬链接共享 inode，软链接是独立文件</text>
</svg>
<figcaption>图 5　VFS 层次：系统调用 → VFS 统一接口 → 具体文件系统 → 块设备/MTD → 硬件。</figcaption>
</figure>

<div class="table-wrap"><table>
<thead><tr><th>文件系统</th><th>存储介质</th><th>特点</th><th>典型用途</th></tr></thead>
<tbody>
<tr><td>ext4</td><td>eMMC / SD</td><td>日志型、成熟稳定、支持大文件</td><td>通用 rootfs、数据分区</td></tr>
<tr><td>squashfs</td><td>只读镜像</td><td>高压缩比、只读、启动快</td><td>固件、只读 rootfs</td></tr>
<tr><td>jffs2</td><td>NOR Flash</td><td>日志型、支持磨损均衡</td><td>小容量 NOR</td></tr>
<tr><td>ubifs</td><td>NAND Flash</td><td>专为 NAND 设计、磨损均衡、压缩</td><td>大容量 NAND rootfs</td></tr>
<tr><td>yaffs2</td><td>NAND Flash</td><td>专为 NAND、挂载快</td><td>早期 NAND 方案</td></tr>
<tr><td>tmpfs</td><td>内存</td><td>读写快、掉电丢失</td><td>/tmp、/run</td></tr>
<tr><td>initramfs</td><td>内存</td><td>内核自带、用于早期启动</td><td>挂载真实 rootfs 前的过渡</td></tr>
</tbody>
</table></div>

<p>挂载命令：<code>mount -t ext4 /dev/mmcblk0p2 /mnt</code>；开机自动挂载写在 <code>/etc/fstab</code>。嵌入式设备频繁掉电，rootfs 常做成<strong>只读 squashfs + 可写 overlay</strong>，避免文件系统损坏。</p>

<h2>六、中断、驱动与设备树</h2>
<p>中断是硬件通知 CPU 的机制。完整流程是：外设产生中断 → 中断控制器（GIC）仲裁 → CPU 跳转到异常向量 → 内核调用对应的中断处理函数 → <strong>上半部</strong>快速处理关键动作 → <strong>下半部</strong>延后处理耗时工作。</p>

<figure>
<svg viewBox="0 0 760 320" role="img" aria-label="Linux 中断处理流程">
  <g text-anchor="middle" font-size="11.5">
    <rect x="30" y="28" width="128" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="94" y="57" fill="var(--text)">外设产生中断</text>

    <rect x="190" y="28" width="128" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="254" y="57" fill="var(--text)">GIC 仲裁</text>

    <rect x="350" y="28" width="150" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="425" y="57" fill="var(--text)">异常向量 / 入口</text>

    <rect x="532" y="28" width="198" height="48" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
    <text x="631" y="57" fill="var(--accent)">上半部：快速响应、清中断</text>

    <rect x="350" y="130" width="380" height="56" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="540" y="153" font-size="12" font-weight="700" fill="var(--text)">下半部：延后处理耗时工作</text>
    <text x="540" y="174" font-size="10.5" fill="var(--muted)">softirq / tasklet / workqueue</text>

    <rect x="120" y="130" width="190" height="56" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="215" y="153" font-size="11.5" fill="var(--text)">返回被中断的进程</text>
    <text x="215" y="174" font-size="10.5" fill="var(--muted)">或调度更高优先级任务</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.6" fill="none">
    <line x1="158" y1="52" x2="186" y2="52"/><path d="M186 52 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="318" y1="52" x2="346" y2="52"/><path d="M346 52 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="500" y1="52" x2="528" y2="52"/><path d="M528 52 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="631" y1="76" x2="600" y2="126"/><path d="M600 126 l9 -6 -2 9 Z" fill="var(--accent)" stroke="none"/>
    <line x1="350" y1="158" x2="314" y2="158"/><path d="M314 158 l9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <text x="380" y="232" font-size="11.5" fill="var(--muted)" text-anchor="middle">上半部不能睡眠、不能调用可能阻塞的函数；耗时操作、内存分配、copy_to_user 必须放到下半部</text>
  <text x="380" y="256" font-size="11.5" fill="var(--muted)" text-anchor="middle">workqueue 运行在进程上下文，可以睡眠；softirq/tasklet 运行在中断上下文，不能睡眠</text>
  <text x="380" y="280" font-size="11.5" fill="var(--muted)" text-anchor="middle">驱动通过 request_irq() 注册中断号和处理函数，释放时用 free_irq()</text>
</svg>
<figcaption>图 6　中断处理分两段：上半部在中断上下文快速完成关键操作，下半部延后处理耗时工作。</figcaption>
</figure>

<h3>6.1 字符设备驱动</h3>
<p>字符设备按字节流访问，是最常见的驱动类型。驱动核心是填写 <strong>file_operations</strong> 结构体（open、read、write、ioctl、release），向内核注册<strong>主设备号</strong>和<strong>次设备号</strong>，再创建设备节点。</p>
<div class="formula">设备节点：mknod /dev/demo c 240 0<br>c 表示字符设备，240 为主设备号，0 为次设备号<br>用户 open("/dev/demo") → VFS 按主设备号找到驱动 → 调用 file_operations.open</div>

<div class="table-wrap"><table>
<thead><tr><th>驱动类型</th><th>访问方式</th><th>典型设备</th><th>核心结构</th></tr></thead>
<tbody>
<tr><td>字符设备</td><td>字节流，顺序访问</td><td>串口、按键、LED、ADC</td><td>file_operations</td></tr>
<tr><td>块设备</td><td>按块读写，可随机访问</td><td>eMMC、SD 卡、NAND</td><td>block_device_operations</td></tr>
<tr><td>网络设备</td><td>数据包收发</td><td>以太网、WiFi</td><td>net_device</td></tr>
</tbody>
</table></div>

<h3>6.2 设备树</h3>
<p>ARM 平台用<strong>设备树（.dts / .dtb）</strong>描述硬件，内核启动时解析设备树，按 <code>compatible</code> 属性匹配驱动，避免把板级信息硬编码进内核。常见节点属性：</p>
<div class="formula">compatible = "vendor,device";　用于匹配驱动<br>reg = &lt;0x40000000 0x1000&gt;;　寄存器基地址与长度<br>interrupts = &lt;0 32 4&gt;;　中断号与触发方式<br>status = "okay";　启用 / "disabled" 禁用</div>

<h2>七、系统调用：用户态与内核态的边界</h2>
<p>应用程序不能直接访问硬件，必须通过系统调用陷入内核。以 ARM 为例，用户态执行 <code>svc</code> 指令触发异常，CPU 切换到内核态，按系统调用号查 <code>sys_call_table</code> 找到处理函数，完成后返回用户态。</p>

<figure>
<svg viewBox="0 0 760 280" role="img" aria-label="用户态与内核态系统调用切换示意图">
  <rect x="60" y="30" width="640" height="96" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="380" y="56" font-size="12.5" font-weight="700" fill="var(--text)" text-anchor="middle">用户态（user mode）</text>
  <g font-size="11" fill="var(--text-2)" text-anchor="middle">
    <rect x="110" y="72" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="185" y="96">应用程序 app</text>
    <rect x="300" y="72" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="375" y="96">glibc 封装</text>
    <rect x="490" y="72" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="565" y="96">系统调用号</text>
  </g>

  <rect x="60" y="164" width="640" height="96" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="380" y="190" font-size="12.5" font-weight="700" fill="var(--accent)" text-anchor="middle">内核态（kernel mode）</text>
  <g font-size="11" fill="var(--text-2)" text-anchor="middle">
    <rect x="110" y="206" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="185" y="230">sys_call_table</text>
    <rect x="300" y="206" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="375" y="230">sys_open / sys_read</text>
    <rect x="490" y="206" width="150" height="38" rx="6" fill="var(--bg-elev)" stroke="var(--line)"/>
    <text x="565" y="230">驱动 / 硬件</text>
  </g>

  <g stroke="var(--accent)" stroke-width="1.8" fill="none">
    <line x1="565" y1="110" x2="565" y2="160"/><path d="M565 160 l-4 -9 h8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="185" y1="164" x2="185" y2="114"/><path d="M185 114 l-4 9 h8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <text x="600" y="140" font-size="10.5" fill="var(--accent)">svc 陷入</text>
  <text x="150" y="140" font-size="10.5" fill="var(--accent)" text-anchor="end">返回用户态</text>
</svg>
<figcaption>图 7　系统调用切换：用户态通过 svc 陷入内核，按系统调用号查表执行，完成后返回用户态。</figcaption>
</figure>

<p>内核不能直接解引用用户态指针，必须用 <code>copy_from_user</code> / <code>copy_to_user</code> 做安全拷贝，否则用户传入非法地址会导致内核崩溃。这也解释了为什么驱动里不能直接写 <code>memcpy</code>。</p>

<h2>八、交叉编译与系统构建</h2>
<p>嵌入式目标板资源有限，通常在 x86 宿主机上编译 ARM 程序，这叫<strong>交叉编译</strong>。工具链前缀表明目标平台，例如 <code>arm-linux-gnueabihf-gcc</code> 表示 ARM 架构、Linux 系统、GNU 工具链、硬浮点 ABI。</p>

<figure>
<svg viewBox="0 0 760 220" role="img" aria-label="嵌入式 Linux 系统构建流程">
  <g text-anchor="middle" font-size="11">
    <rect x="14" y="64" width="112" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="70" y="86" fill="var(--text)">源码</text>
    <text x="70" y="103" font-size="10" fill="var(--muted)">内核 / U-Boot</text>

    <rect x="142" y="64" width="112" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="198" y="86" fill="var(--text)">配置</text>
    <text x="198" y="103" font-size="10" fill="var(--muted)">menuconfig</text>

    <rect x="270" y="64" width="112" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="326" y="86" fill="var(--text)">交叉编译</text>
    <text x="326" y="103" font-size="10" fill="var(--muted)">arm-...-gcc</text>

    <rect x="398" y="64" width="112" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="454" y="86" fill="var(--text)">制作 rootfs</text>
    <text x="454" y="103" font-size="10" fill="var(--muted)">BusyBox</text>

    <rect x="526" y="64" width="102" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="577" y="86" fill="var(--text)">打包镜像</text>
    <text x="577" y="103" font-size="10" fill="var(--muted)">zImage + dtb</text>

    <rect x="644" y="64" width="100" height="48" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="694" y="86" fill="var(--text)">烧录</text>
    <text x="694" y="103" font-size="10" fill="var(--muted)">SD / USB / 网口</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.6" fill="none">
    <line x1="126" y1="88" x2="138" y2="88"/><path d="M138 88 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="254" y1="88" x2="266" y2="88"/><path d="M266 88 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="382" y1="88" x2="394" y2="88"/><path d="M394 88 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="510" y1="88" x2="522" y2="88"/><path d="M522 88 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="628" y1="88" x2="640" y2="88"/><path d="M640 88 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <text x="380" y="150" font-size="11.5" fill="var(--muted)" text-anchor="middle">关键产物：U-Boot 镜像、内核 zImage、设备树 dtb、rootfs 镜像（ext4 / squashfs / ubifs）</text>
  <text x="380" y="174" font-size="11.5" fill="var(--muted)" text-anchor="middle">Buildroot / Yocto 可以把上述步骤自动化，一条命令生成完整镜像</text>
  <text x="380" y="198" font-size="11.5" fill="var(--muted)" text-anchor="middle">注意：动态链接的程序要在目标板放对应的 .so，否则报 "not found"；静态链接体积大但依赖少</text>
</svg>
<figcaption>图 8　系统构建流程：配置 → 交叉编译 → 制作 rootfs → 打包镜像 → 烧录到目标板。</figcaption>
</figure>

<div class="table-wrap"><table>
<thead><tr><th>环节</th><th>常用工具 / 命令</th><th>作用</th></tr></thead>
<tbody>
<tr><td>工具链</td><td>arm-linux-gnueabihf-gcc</td><td>生成 ARM 可执行文件</td></tr>
<tr><td>内核配置</td><td>make menuconfig</td><td>图形化选择驱动与功能</td></tr>
<tr><td>内核编译</td><td>make zImage dtbs -j8</td><td>生成内核与设备树</td></tr>
<tr><td>根文件系统</td><td>BusyBox、Buildroot</td><td>提供 shell 与基础命令</td></tr>
<tr><td>镜像制作</td><td>mkfs.ext4、mksquashfs、mkimage</td><td>生成可烧录镜像</td></tr>
<tr><td>烧录</td><td>dd、fastboot、TFTP</td><td>写入 SD/eMMC/NAND</td></tr>
</tbody>
</table></div>

<h2>九、常用命令速查</h2>
<div class="table-wrap"><table>
<thead><tr><th>类别</th><th>命令</th><th>说明</th></tr></thead>
<tbody>
<tr><td>文件</td><td>ls -l、cp -r、mv、rm -rf、ln -s</td><td>查看、复制、移动、删除、软链接</td></tr>
<tr><td>查找</td><td>find / -name "*.conf"、grep -rn "key" .</td><td>按名查找、按内容搜索</td></tr>
<tr><td>权限</td><td>chmod 755 file、chown user:group file</td><td>rwx 对应 4/2/1</td></tr>
<tr><td>磁盘</td><td>df -h、du -sh、mount、umount</td><td>容量、目录大小、挂载</td></tr>
<tr><td>进程</td><td>ps aux、top、kill、nice</td><td>查看与管理进程</td></tr>
<tr><td>系统</td><td>uname -a、dmesg、free -h、uptime</td><td>内核版本、启动日志、内存</td></tr>
<tr><td>网络</td><td>ifconfig、ping、ssh、scp、netstat</td><td>配置与调试网络</td></tr>
<tr><td>压缩</td><td>tar -zcvf x.tar.gz dir、tar -zxvf x.tar.gz</td><td>打包与解包</td></tr>
</tbody>
</table></div>

<p>权限记忆法：r = 4、w = 2、x = 1。755 表示所有者 rwx、同组 r-x、其他 r-x；644 表示所有者 rw-、同组 r--、其他 r--。目录必须有 x 权限才能进入。</p>

<h2>十、进程间通信与同步</h2>
<div class="table-wrap"><table>
<thead><tr><th>方式</th><th>特点</th><th>适用场景</th></tr></thead>
<tbody>
<tr><td>管道 pipe</td><td>半双工、只能父子/兄弟进程间使用</td><td>shell 命令串联</td></tr>
<tr><td>命名管道 FIFO</td><td>有文件名、无关进程也能通信</td><td>本机进程通信</td></tr>
<tr><td>消息队列</td><td>按消息类型收发、可保留</td><td>结构化消息传递</td></tr>
<tr><td>共享内存</td><td>最快，需配信号量同步</td><td>大数据量共享</td></tr>
<tr><td>信号量</td><td>计数器，用于互斥与同步</td><td>临界区保护</td></tr>
<tr><td>信号 signal</td><td>异步通知，如 SIGKILL、SIGTERM</td><td>进程控制</td></tr>
<tr><td>套接字 socket</td><td>可跨主机、全双工</td><td>网络通信</td></tr>
</tbody>
</table></div>

<p>死锁的四个必要条件：<strong>互斥、占有并等待、不可剥夺、循环等待</strong>。破坏其中任意一个即可避免死锁，工程上最常用的是"按固定顺序申请锁"来破坏循环等待。</p>

<h2>十一、高频易错点</h2>
<ul>
<li>僵尸进程不是"没死"，而是"死了没被回收"，kill −9 也杀不掉，必须父进程 wait；</li>
<li>孤儿进程会被 init/systemd 收养，不会造成资源泄漏；</li>
<li>中断上半部不能睡眠，不能调用可能阻塞的函数，耗时工作必须放下半部；</li>
<li>系统调用传递用户指针必须用 copy_from_user / copy_to_user；</li>
<li>字符设备节点的主设备号必须与驱动注册的一致，否则 open 失败；</li>
<li>设备树的 compatible 必须与驱动 of_match_table 完全匹配，否则驱动不 probe；</li>
<li>交叉编译出的程序不能在宿主机直接运行，反之亦然；</li>
<li>只读 rootfs 上直接改文件会失败，需要 remount 或 overlay；</li>
<li>页表计算注意单位：4 KB = 2<sup>12</sup> B，所以页内偏移 12 位；</li>
<li>kill 默认发送 SIGTERM（15），进程可以捕获；SIGKILL（9）不可捕获。</li>
</ul>

<h2>十二、练习题</h2>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">1</span>把嵌入式 Linux 的启动阶段按正确顺序排列：① 挂载根文件系统 ② U-Boot 加载内核 ③ 启动 init 进程 ④ BootROM 上电 ⑤ SPL 初始化 DRAM ⑥ 内核初始化子系统。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>④ → ⑤ → ② → ⑥ → ① → ③。</p>
      <p><strong>解析：</strong>上电后先执行片内 BootROM，随后 SPL 在 SRAM 中初始化 DRAM 并把 U-Boot 搬到 DRAM；U-Boot 加载内核与设备树并跳转；内核完成子系统初始化后挂载 rootfs，最后启动 1 号 init 进程。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">2</span>调用 fork() 后，父进程和子进程的返回值分别是什么？fork 为什么采用写时复制？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>父进程返回子进程的 PID（大于 0），子进程返回 0，失败返回 −1。</p>
      <p>写时复制（COW）让父子进程最初共享同一份物理页，只有任一方写入时才复制该页。这样 fork 不必立刻复制整个地址空间，开销小、速度快；而 fork 之后通常紧接着 exec 加载新程序，原来的地址空间马上被替换，提前复制就浪费了。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">3</span>什么是僵尸进程？它有什么危害？如何避免和清理？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>子进程已经退出，但父进程没有调用 wait/waitpid 回收，子进程的 task_struct 仍留在进程表中，处于 ZOMBIE 状态。</p>
      <p>危害：占用 PID 和内核栈等少量资源，大量僵尸会导致 PID 耗尽、无法创建新进程。清理方法：父进程调用 wait/waitpid；父进程先退出让 init 收养；或杀掉父进程后由 init 回收。根本办法是编写程序时正确处理 SIGCHLD 或使用 waitpid 循环回收。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">4</span>32 位系统、页大小 4 KB、每个页表项 4 B。求页内偏移位数、页号位数、页表项数量和单级页表大小。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong></p>
      <div class="formula">4 KB = 2<sup>12</sup> B → 页内偏移 12 位<br>页号位数 = 32 − 12 = 20 位<br>页表项数 = 2<sup>20</sup> = 1 048 576 项<br>单级页表大小 = 1 048 576 × 4 B = 4 MB</div>
      <p>每个进程都维护一张 4 MB 的单级页表太浪费，所以实际采用两级或多级页表，并配合 TLB 缓存常用映射。ARMv7 使用两级页表。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">5</span>命令 chmod 754 file 执行后，文件所有者、同组用户、其他用户分别有什么权限？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>7 = 4 + 2 + 1 → rwx；5 = 4 + 1 → r-x；4 = 4 → r--。</p>
      <p>即所有者可读、写、执行；同组用户可读、可执行；其他用户只可读。注意目录的执行权限表示"可以进入该目录"，没有 x 就无法 cd 进去。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">6</span>字符设备驱动中主设备号和次设备号分别有什么用？如何创建一个主设备号为 240、次设备号为 0 的字符设备节点？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>主设备号标识对应的驱动程序，内核据此找到 file_operations；次设备号由驱动自行使用，用来区分同一驱动下的多个设备实例。</p>
      <p>创建设备节点：</p>
      <div class="formula">mknod /dev/demo c 240 0</div>
      <p>其中 c 表示字符设备。用户 open("/dev/demo") 时，VFS 按主设备号 240 找到注册的驱动，再调用它的 open 函数。也可以用 class_create + device_create 让内核自动创建节点。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">7</span>什么是交叉编译？为什么嵌入式开发要做交叉编译？使用 arm-linux-gnueabihf-gcc 编译出的程序能否直接在 x86 电脑上运行？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>交叉编译是在一种平台（宿主机，通常是 x86 Linux）上生成另一种平台（目标机，ARM）可执行代码的过程。</p>
      <p>原因：目标板 CPU 架构不同、内存和存储有限、编译工具链和依赖库不完整，直接在板上编译既慢又可能放不下。使用工具链前缀 arm-linux-gnueabihf 指定目标架构、操作系统、ABI 和浮点方式。</p>
      <p>编译出的 ARM 程序<strong>不能</strong>直接在 x86 电脑运行，会报 "cannot execute binary file" 或格式错误；反之 x86 程序也不能在 ARM 板上运行。需要借助 QEMU 模拟或直接在目标板上运行。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">8</span>中断处理为什么分上半部和下半部？workqueue 与 tasklet 的主要区别是什么？死锁的四个必要条件是什么？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>中断上下文要求快速响应，长时间关中断会丢失其他中断、增加系统延迟。因此上半部只做最紧急的事（清中断标志、读寄存器、唤醒下半部），耗时操作放到下半部延后执行。</p>
      <p>区别：tasklet 运行在软中断上下文，不能睡眠、不能调用可能阻塞的函数，同一 tasklet 不会并发执行；workqueue 运行在进程上下文，可以睡眠、可以调用阻塞函数，适合需要内存分配或与用户态交互的工作。</p>
      <p>死锁四个必要条件：互斥、占有并等待、不可剥夺、循环等待。破坏任一条件即可避免死锁，常用做法是按固定顺序申请锁，破坏循环等待。</p>
    </div>
  </details>
</div>
`
  }
);
