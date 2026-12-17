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

## Install

```console
pip install hwntools            # core + the Reflex Rust tools (prebuilt, no Rust needed)
pip install "hwntools[serial]"  # + pyserial for real serial ports
```

Python 3.10 or newer. The core has zero third-party dependencies. See
[Installation](getting-started/installation.md) for the optional external programs.

<p class="hwn-aside">For devices you own or may assess. Flash writes can brick hardware.
<a href="safety/">Safety and legal</a></p>
