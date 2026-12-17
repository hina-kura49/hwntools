---
description: >-
  hwntools is pwntools for hardware: script UART consoles, U-Boot, Linux shells, JTAG/OpenOCD,
  SPI flash and firmware triage from one Python file.
hide:
  - navigation
  - toc
---

# hwntools

<div class="hwn-hero" markdown>

<a class="hwn-pill hwn-in" href="learn/terminal/">New: <code>hwn learn</code> in your terminal <span>→</span></a>

<p class="hwn-title hwn-in">pwntools for hardware</p>

<p class="hwn-lead hwn-in">Script UART consoles, U-Boot, Linux shells, JTAG and SPI flash from one
Python file. Then triage the firmware you pulled out.</p>

<p class="hwn-actions hwn-in" markdown>
[Get started](learn/index.md){ .md-button .md-button--primary }
[GitHub](https://github.com/reflex-hs/hwntools){ .md-button }
</p>

</div>

<div class="hwn-demo hwn-in" markdown>

<div class="hwn-demo__code" markdown>

```python
from hwntools import *

ub = UBoot(serial("/dev/ttyUSB0", 115200)); ub.interrupt()
ub.run("sf probe; sf read 0x82000000 0x0 0x1000000")
ub.dump(0x82000000, 0x1000000, out="flash.bin")
```

</div>

<div class="hwn-term" role="img" aria-label="Output: U-Boot interrupted, the 16 MiB SPI flash read into RAM and dumped to flash.bin">
<div class="hwn-term__bar"><i></i><i></i><i></i></div>
<div class="hwn-term__body"><code>[+] Interrupting U-Boot autoboot: got prompt b'=> '
SF: Detected w25q128 with page size 256 Bytes, erase size 4 KiB, total 16 MiB
SF: 16777216 bytes @ 0x0 Read: OK
[+] Dumping 0x1000000 bytes from 0x82000000: 16777216 bytes</code></div>
</div>

</div>

<p class="hwn-aside">No board yet? The same calls run against the
<a href="getting-started/simulator/">built-in simulator</a>.</p>

<div class="hwn-section hwn-section--vs" markdown="0">
<div class="hwn-stages__head hwn-in">
<p class="hwn-big">Same feel as pwntools.<br><span>Built for the board, not the binary.</span></p>
<p class="hwn-stages__sub">If you have written a pwntools exploit, you already know the tubes, the logging and the packing helpers. hwntools points them at hardware.</p>
</div>
<div class="hwn-vs hwn-in">
<div class="hwn-vs__col">
<p class="hwn-vs__name">pwntools</p>
<pre class="hwn-code"><code><em>from</em> pwn <em>import</em> *

io = remote(<u>"ctf.example"</u>, <em>1337</em>)
io.<mark>recvuntil</mark>(<u>b"> "</u>)
io.<mark>sendline</mark>(cyclic(<em>64</em>))</code></pre>
</div>
<div class="hwn-vs__col hwn-vs__col--us">
<p class="hwn-vs__name">hwntools</p>
<pre class="hwn-code"><code><em>from</em> hwntools <em>import</em> *

io = serial(<u>"/dev/ttyUSB0"</u>, <em>115200</em>)
io.<mark>recvuntil</mark>(<u>b"login: "</u>)
io.<mark>sendline</mark>(<u>b"root"</u>)</code></pre>
</div>
</div>
<div class="hwn-table hwn-in" role="table" aria-label="pwntools and hwntools compared">
<div class="hwn-table__row hwn-table__row--head" role="row"><span role="columnheader"></span><span role="columnheader">pwntools</span><span role="columnheader">hwntools</span></div>
<div class="hwn-table__row" role="row"><span role="rowheader">Target</span><span role="cell">A program or a network service</span><span role="cell">A device on your desk</span></div>
<div class="hwn-table__row" role="row"><span role="rowheader">Way in</span><span role="cell">Process, TCP, SSH</span><span role="cell">UART, ser2net, JTAG / SWD, an SPI clip</span></div>
<div class="hwn-table__row" role="row"><span role="rowheader">The work</span><span role="cell">ROP, shellcode, ELF, gdb</span><span role="cell">U-Boot, shells over UART, flash dumps, firmware triage</span></div>
<div class="hwn-table__row" role="row"><span role="rowheader">Practice on</span><span role="cell">CTF challenges</span><span role="cell">The built-in simulator and <code>hwn learn</code></span></div>
<div class="hwn-table__row hwn-table__row--same" role="row"><span role="rowheader">The same</span><span role="cell" class="hwn-span2"><code>recvuntil</code> <code>sendline</code> <code>interactive</code> <code>log.progress</code> <code>p32</code> <code>flat</code> <code>cyclic</code> <code>xor</code> <code>hexdump</code></span></div>
</div>
<p class="hwn-aside">hwntools does not depend on pwntools. Install both when the firmware hands you a binary to exploit.</p>
</div>

<div class="hwn-stages" markdown="0">
<div class="hwn-stages__head hwn-in">
<p class="hwn-big">The whole first day.<br><span>One Python file.</span></p>
<p class="hwn-stages__sub">From an unknown UART to a list of findings. Every step is one call, and each one runs against the lab board in <code>hwn learn</code>.</p>
</div>
<div class="hwn-stages__body">
<nav class="hwn-stages__nav" aria-label="Steps">
<a href="#connect" class="is-active"><span>01</span>Connect</a>
<a href="#get-in"><span>02</span>Get in</a>
<a href="#pull"><span>03</span>Pull the flash</a>
<a href="#triage"><span>04</span>Triage</a>
</nav>
<div class="hwn-stages__list">
<article class="hwn-stage hwn-stage--1" id="connect">
<div class="hwn-stage__main">
<span class="hwn-chip">Auto baud</span>
<h3 class="hwn-stage__title"><span>01</span> Connect</h3>
<p>Find the console and its baud rate, then talk to it with pwntools' <code>recvuntil</code> and <code>sendline</code> over serial, TCP or a process.</p>
<p class="hwn-replaces">Replaces <s>screen</s> <s>minicom</s> <s>guessing the baud</s></p>
<pre class="hwn-code"><code><em>best</em> = autobaud(<u>"/dev/ttyUSB0"</u>)[<em>0</em>]
io = serial(<u>"/dev/ttyUSB0"</u>, best.baud)
io.recvuntil(<u>b"login: "</u>)</code></pre>
<a class="hwn-more" href="guides/serial/">UART and serial <span>→</span></a>
</div>
<div class="hwn-stage__side">
<p class="hwn-side__title">Score per baud rate</p>
<p class="hwn-side__sub">Readable text scores near 1. Wrong rates read as line noise.</p>
<div class="hwn-bars">
<div class="hwn-bar is-hi"><span class="hwn-bar__l">115200<small>the right one</small></span><span class="hwn-bar__t"><i style="--v:1.000"></i></span><b>0.96</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">500000<small></small></span><span class="hwn-bar__t"><i style="--v:0.292"></i></span><b>0.28</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">921600<small></small></span><span class="hwn-bar__t"><i style="--v:0.292"></i></span><b>0.28</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">74880<small></small></span><span class="hwn-bar__t"><i style="--v:0.271"></i></span><b>0.26</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">3000000<small></small></span><span class="hwn-bar__t"><i style="--v:0.260"></i></span><b>0.25</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">9600<small></small></span><span class="hwn-bar__t"><i style="--v:0.240"></i></span><b>0.23</b></div>
</div>
<p class="hwn-side__note">The lab UART in <code>hwn learn</code>, top 6 of 18 rates.</p>
</div>
</article>
<article class="hwn-stage hwn-stage--2" id="get-in">
<div class="hwn-stage__main">
<span class="hwn-chip">Root shell</span>
<h3 class="hwn-stage__title"><span>02</span> Get in</h3>
<p>Stop autoboot, audit the environment, and boot once with <code>init=/bin/sh</code>. At a Linux prompt, log in and run commands with exit codes.</p>
<p class="hwn-replaces">Replaces <s>mashing Enter at power-on</s> <s>typing setenv by hand</s></p>
<pre class="hwn-code"><code>ub = UBoot(io); ub.interrupt()
ub.audit_env()
ub.inject_bootargs(<u>"init=/bin/sh"</u>, boot=<em>True</em>)</code></pre>
<a class="hwn-more" href="guides/uboot/">U-Boot <span>→</span></a>
</div>
<div class="hwn-stage__side">
<p class="hwn-side__title">bootargs, before and after</p>
<p class="hwn-side__sub">Changed in RAM only. Nothing is saved to the board.</p>
<div class="hwn-env">
<div class="hwn-env__row"><span>bootdelay</span><code>3</code></div>
<div class="hwn-env__row"><span>bootcmd</span><code>sf probe; sf read 0x82000000 0x0 0x8000; bootm 0x82003000</code></div>
<div class="hwn-env__row is-hi"><span>bootargs</span><code>console=ttyS0,115200 root=/dev/ram0 rw <ins>init=/bin/sh</ins></code></div>
</div>
<p class="hwn-side__note">The lab board's environment, read with <code>ub.printenv()</code>.</p>
</div>
</article>
<article class="hwn-stage hwn-stage--3" id="pull">
<div class="hwn-stage__main">
<span class="hwn-chip">Read twice</span>
<h3 class="hwn-stage__title"><span>03</span> Pull the flash</h3>
<p>Dump through U-Boot with <code>md.b</code>, resuming where a loose wire cut it off, or read the chip with flashrom twice and compare. JTAG works too.</p>
<p class="hwn-replaces">Replaces <s>copying md.b output</s> <s>flashrom, cmp, repeat</s></p>
<pre class="hwn-code"><code>ub.dump(<em>0x82000000</em>, <em>0x1000000</em>, out=<u>"flash.bin"</u>)
<i># or, with a clip on the chip</i>
Flashrom().read(<u>"flash.bin"</u>)</code></pre>
<a class="hwn-more" href="guides/spi-flash/">SPI flash <span>→</span></a>
</div>
<div class="hwn-stage__side">
<p class="hwn-side__title">Three ways out</p>
<p class="hwn-side__sub">Use whatever the board gives you.</p>
<div class="hwn-ways">
<div class="hwn-way"><b>U-Boot</b><span>md.b over the console, resumable</span><i></i></div>
<div class="hwn-way"><b>flashrom</b><span>SPI clip, two reads must match</span><i></i></div>
<div class="hwn-way"><b>OpenOCD</b><span>JTAG / SWD, halt and read memory</span><i></i></div>
</div>
<p class="hwn-side__note">The lab image: 32 KiB, sha256 <code>7ef5b7f2…</code></p>
</div>
</article>
<article class="hwn-stage hwn-stage--4" id="triage">
<div class="hwn-stage__main">
<span class="hwn-chip">Safe unpack</span>
<h3 class="hwn-stage__title"><span>04</span> Triage</h3>
<p>Unpack with unblob, binwalk or a built-in extractor that refuses path tricks, then look for credentials, open shells and weak boot settings.</p>
<p class="hwn-replaces">Replaces <s>binwalk -e</s> <s>grep -r password</s></p>
<pre class="hwn-code"><code><i>$</i> hwn fw analyze flash.bin</code></pre>
<a class="hwn-more" href="guides/firmware/">Firmware analysis <span>→</span></a>
</div>
<div class="hwn-stage__side">
<p class="hwn-side__title">Findings in the lab firmware</p>
<p class="hwn-side__sub">21 in total, by severity.</p>
<div class="hwn-bars hwn-bars--sev">
<div class="hwn-bar is-hi"><span class="hwn-bar__l">Critical<small>init=/bin/sh, empty password, bind shell</small></span><span class="hwn-bar__t"><i style="--v:0.833"></i></span><b>5</b></div>
<div class="hwn-bar is-hi"><span class="hwn-bar__l">High<small>no autoboot stop key, open serial shell</small></span><span class="hwn-bar__t"><i style="--v:0.667"></i></span><b>4</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">Medium<small>kernel console, weak hash, old component</small></span><span class="hwn-bar__t"><i style="--v:1.000"></i></span><b>6</b></div>
<div class="hwn-bar"><span class="hwn-bar__l">Low<small>console not silenced, unsigned kernel</small></span><span class="hwn-bar__t"><i style="--v:1.000"></i></span><b>6</b></div>
</div>
<p class="hwn-side__note">From <code>hwn fw analyze</code> on the image <code>hwn learn</code> builds.</p>
</div>
</article>
</div>
</div>
</div>

<div class="hwn-section" markdown="0">
<div class="hwn-stages__head hwn-in">
<p class="hwn-big">Install in one line.<br><span>Script the board today.</span></p>
<p class="hwn-stages__sub">A pure-Python core with the Reflex Rust tools prebuilt in the wheel. Nothing to compile, nothing else to set up.</p>
</div>
<div class="hwn-install hwn-in">
<div class="hwn-install__main">
<div class="hwn-tabs" role="tablist" aria-label="Installer">
<button role="tab" aria-selected="true" data-tab="pip">pip</button>
<button role="tab" aria-selected="false" data-tab="uv">uv</button>
<button role="tab" aria-selected="false" data-tab="pipx">pipx</button>
<i class="hwn-tabs__ink"></i>
</div>
<div class="hwn-cmds" data-panel="pip">
<div class="hwn-cmd"><code><i>$</i> pip install hwntools</code><button class="hwn-copy" aria-label="Copy">Copy</button></div>
<div class="hwn-cmd"><code><i>$</i> pip install "hwntools[serial]"</code><button class="hwn-copy" aria-label="Copy">Copy</button><small>+ pyserial, for real serial ports</small></div>
</div>
<div class="hwn-cmds" data-panel="uv" hidden>
<div class="hwn-cmd"><code><i>$</i> uv pip install hwntools</code><button class="hwn-copy" aria-label="Copy">Copy</button></div>
<div class="hwn-cmd"><code><i>$</i> uv pip install "hwntools[serial]"</code><button class="hwn-copy" aria-label="Copy">Copy</button><small>+ pyserial, for real serial ports</small></div>
</div>
<div class="hwn-cmds" data-panel="pipx" hidden>
<div class="hwn-cmd"><code><i>$</i> pipx install "hwntools[serial]"</code><button class="hwn-copy" aria-label="Copy">Copy</button><small>just the <code>hwn</code> command, in its own environment</small></div>
</div>
</div>
<div class="hwn-install__side">
<ul class="hwn-facts">
<li><b>Python 3.10+</b><span>on Linux, macOS and Windows, tested on all three</span></li>
<li><b>No third-party Python dependencies</b><span>in the core; pyserial only for real ports</span></li>
<li><b>Rust tools included</b><span>fwsift, bootlint, baudhound and mcpwarden, prebuilt</span></li>
</ul>
<p class="hwn-side__note">Used when present: <span class="hwn-tag">flashrom</span><span class="hwn-tag">OpenOCD</span><span class="hwn-tag">unblob</span><span class="hwn-tag">binwalk</span> <a class="hwn-more" href="getting-started/installation/">Installation <span>→</span></a></p>
</div>
</div>
</div>

<div class="hwn-section" markdown="0">
<div class="hwn-stages__head hwn-in">
<p class="hwn-big">Built in the open.<br><span>Bring your board.</span></p>
<p class="hwn-stages__sub">MIT licensed. Questions, new boards and fixes are all welcome, and the simulator means you can help without hardware.</p>
</div>
<div class="hwn-community">
<a class="hwn-card hwn-in hwn-card--1" href="https://github.com/reflex-hs/hwntools/discussions">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M20 9h0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-3"/></svg>
<b>Discussions</b><span>Ask a question, share a board, show what you found.</span><em>Join →</em></a>
<a class="hwn-card hwn-in hwn-card--2" href="https://github.com/reflex-hs/hwntools/labels/good%20first%20issue">
<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>
<b>Good first issues</b><span>Small, scoped tasks for a first pull request.</span><em>Pick one →</em></a>
<a class="hwn-card hwn-in hwn-card--3" href="contributing/">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
<b>Contributing</b><span>Set up, run the tests against the simulator, open a PR.</span><em>Read the guide →</em></a>
<a class="hwn-card hwn-in hwn-card--4" href="https://github.com/reflex-hs/hwntools/security/advisories/new">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>
<b>Report a vulnerability</b><span>Privately, through GitHub's advisory form.</span><em>Report →</em></a>
</div>
<div class="hwn-band hwn-in">
<p><b>hwntools is built by Reflex Hardware Security.</b> Hardware security assessments for robots, drones, edge AI and IoT devices.</p>
<p class="hwn-band__links"><a class="md-button md-button--primary" href="https://github.com/reflex-hs/hwntools">Star on GitHub</a><a class="hwn-more" href="https://reflex-hs.jp">reflex-hs.jp <span>→</span></a></p>
</div>
</div>

<p class="hwn-aside">For devices you own or may assess. Flash writes can brick hardware.
<a href="safety/">Safety and legal</a></p>
