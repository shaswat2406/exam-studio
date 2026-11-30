import type { QuestionSet } from '../types/quiz';

export const defaultQuestionSet: QuestionSet = {
  id: 'set-cs-os-dsa',
  title: 'Units 1, 2 & 4 Comprehensive Academic Exam Prep',
  subject: 'Operating Systems & Algorithm Engineering',
  description: 'High-yield exam preparation set covering Unit 1 (Process Management), Unit 2 (CPU & Memory), and Unit 4 (Storage & Coding Implementations).',
  createdAt: Date.now() - 86400000,
  updatedAt: Date.now(),
  units: ['Unit 1: Process Management & Concurrency', 'Unit 2: Memory Management & CPU Scheduling', 'Unit 4: File Systems & Coding Algorithms'],
  questions: [
    // UNIT 1: Process Management & Concurrency
    {
      id: 'q-101',
      unit: 'Unit 1: Process Management & Concurrency',
      type: 'mcq',
      title: 'Context Switching Overhead',
      prompt: 'Which of the following hardware or software actions occurs during a process context switch performed by the OS kernel?',
      options: [
        'A) Saving PCB state and loading the next process state',
        'B) Recompiling the binary executable of the incoming process',
        'C) Permanently clearing cache and disk storage',
        'D) Resetting the system clock interrupts to zero'
      ],
      correctAnswer: 'A',
      explanation: 'During a context switch, the kernel preserves the state (registers, program counter, stack pointer) of the executing process in its Process Control Block (PCB) and loads the saved state of the scheduled process. Recompilation or clearing disk storage never occurs.',
      difficulty: 'easy',
      tags: ['Unit 1', 'Processes', 'OS Kernel'],
    },
    {
      id: 'q-102',
      unit: 'Unit 1: Process Management & Concurrency',
      type: 'mcq',
      title: 'Conditions for Deadlock',
      prompt: 'In Coffman\'s conditions for deadlock, which condition specifies that a resource can only be released voluntarily by the process holding it after that process has completed its task?',
      options: [
        'A) Mutual Exclusion',
        'B) Hold and Wait',
        'C) No Preemption',
        'D) Circular Wait'
      ],
      correctAnswer: 'C',
      explanation: 'No Preemption means resources cannot be preempted forcibly; a resource can be released only voluntarily by the holding process. Violating this condition (preemption) is a primary way to prevent or recover from deadlocks.',
      difficulty: 'medium',
      tags: ['Unit 1', 'Deadlocks', 'Coffman Conditions'],
    },
    {
      id: 'q-103',
      unit: 'Unit 1: Process Management & Concurrency',
      type: 'mcq',
      title: 'Race Condition & Critical Section',
      prompt: 'What critical property ensures that if no process is currently executing in its critical section, only processes not in their remainder sections can participate in deciding who enters next?',
      options: [
        'A) Progress',
        'B) Bounded Waiting',
        'C) Mutual Exclusion',
        'D) Starvation Freedom'
      ],
      correctAnswer: 'A',
      explanation: 'The Progress requirement mandates that if no process is in its critical section and some processes wish to enter, only those processes that are not executing in their remainder sections can participate in deciding which will enter next, and the selection cannot be postponed indefinitely.',
      difficulty: 'hard',
      tags: ['Unit 1', 'Synchronization', 'Semaphores'],
    },
    {
      id: 'q-104-matrix',
      unit: 'Unit 1: Process Management & Concurrency',
      type: 'mcq',
      title: 'Banker\'s Algorithm: Resource Need Matrix Calculation',
      prompt: 'In Deadlock Avoidance using Banker\'s Algorithm, consider a system with 2 processes (P0, P1) and 3 resource types (R1, R2, R3). The Maximum Demand matrix is given by [2,7,9; 4,5,6] and the current Allocation matrix is [1,2,3; 2,1,2]. What is the resulting 2 × 3 Need matrix ($Need = Max - Allocation$)?',
      options: [
        'A) [1,5,6; 2,4,4]',
        'B) [3,9,12; 6,6,8]',
        'C) [2,7,9; 2,1,2]',
        'D) [1,2,3; 4,5,6]'
      ],
      correctAnswer: 'A',
      explanation: 'According to the Banker\'s Algorithm: $Need[i, j] = Max[i, j] - Allocation[i, j]$. Subtracting element-wise: For Process P0: $[2-1, 7-2, 9-3] = [1, 5, 6]$. For Process P1: $[4-2, 5-1, 6-2] = [2, 4, 4]$. Thus, the resulting 2 × 3 Need matrix is [1,5,6; 2,4,4].',
      difficulty: 'medium',
      tags: ['Unit 1', 'Bankers Algorithm', 'Matrices', 'Deadlocks'],
    },

    // UNIT 2: Memory Management & CPU Scheduling
    {
      id: 'q-201',
      unit: 'Unit 2: Memory Management & CPU Scheduling',
      type: 'mcq',
      title: 'Belady\'s Anomaly',
      prompt: 'Belady\'s Anomaly, where increasing the number of page frames leads to an increase in the number of page faults, can occur in which page replacement algorithm?',
      options: [
        'A) Least Recently Used (LRU)',
        'B) Optimal (OPT)',
        'C) First-In-First-Out (FIFO)',
        'D) Most Recently Used (MRU)'
      ],
      correctAnswer: 'C',
      explanation: 'Belady\'s Anomaly is a known anomaly for FIFO page replacement. Stack-based algorithms like LRU and Optimal are immune to Belady\'s Anomaly because the set of pages in memory for n frames is always a subset of pages for n+1 frames.',
      difficulty: 'medium',
      tags: ['Unit 2', 'Virtual Memory', 'Paging'],
    },
    {
      id: 'q-202',
      unit: 'Unit 2: Memory Management & CPU Scheduling',
      type: 'mcq',
      title: 'CPU Scheduling Convoy Effect',
      prompt: 'The Convoy Effect, where many short processes wait for one long CPU-bound process to release the CPU, is predominantly observed in which scheduling discipline?',
      options: [
        'A) Round Robin with small quantum',
        'B) First-Come, First-Served (FCFS)',
        'C) Shortest Remaining Time First (SRTF)',
        'D) Multilevel Feedback Queue'
      ],
      correctAnswer: 'B',
      explanation: 'In FCFS (First-Come, First-Served), if a long CPU-burst process arrives first, all short I/O-bound processes queue up behind it, leading to low CPU and device utilization. This is known as the Convoy Effect.',
      difficulty: 'easy',
      tags: ['Unit 2', 'CPU Scheduling'],
    },
    {
      id: 'q-203',
      unit: 'Unit 2: Memory Management & CPU Scheduling',
      type: 'mcq',
      title: 'Thrashing & Working Set Model',
      prompt: 'What condition triggers thrashing in a virtual memory system?',
      options: [
        'A) The sum of total working set demands exceeds the total physical memory capacity (Σ WSS_i > D)',
        'B) The page size is set equal to the TLB size',
        'C) The CPU utilization reaches 100% due to computational loops',
        'D) All page tables are stored in secondary storage'
      ],
      correctAnswer: 'A',
      explanation: 'Thrashing occurs when the system spends more time paging than executing. According to Denning\'s working set model, if total demand Σ WSS_i exceeds total available memory frames D, processes constantly page fault and swap pages, crashing CPU throughput.',
      difficulty: 'hard',
      tags: ['Unit 2', 'Thrashing', 'Memory'],
    },

    // UNIT 4: File Systems & Coding Problems
    {
      id: 'q-401',
      unit: 'Unit 4: File Systems & Coding Algorithms',
      type: 'mcq',
      title: 'Inode Pointers in Unix File Systems',
      prompt: 'In a standard Unix inode with 12 direct pointers, 1 single indirect, 1 double indirect, and 1 triple indirect pointer, what is the purpose of the indirect pointers?',
      options: [
        'A) To store file access permissions and timestamps',
        'B) To scale file size capacity beyond direct block limitation without wasting inode space for small files',
        'C) To maintain hard links and directory entries',
        'D) To encrypt the filesystem blocks on NVMe'
      ],
      correctAnswer: 'B',
      explanation: 'Direct pointers allow fast O(1) access to small files without extra disk reads. Indirect pointers point to blocks containing pointers to data blocks (or other pointer blocks), allowing the file system to support files gigabytes or terabytes in size without bloating small inodes.',
      difficulty: 'medium',
      tags: ['Unit 4', 'File Systems', 'Inodes'],
    },

    // CODING QUESTION 1 (Python / JS - with Test Cases)
    {
      id: 'q-code-402',
      unit: 'Unit 4: File Systems & Coding Algorithms',
      type: 'coding',
      title: 'Coding: FIFO Page Replacement Fault Counter',
      prompt: `Write a function \`fifo_page_faults(pages, capacity)\` that simulates the First-In-First-Out (FIFO) page replacement algorithm.

Input:
- \`pages\`: A list of integer page reference numbers (e.g., \`[1, 3, 0, 3, 5, 6]\`)
- \`capacity\`: An integer representing the number of frames in physical memory.

Output:
- Return the total number of page faults that occur.

Example:
\`fifo_page_faults([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 3)\` => \`9\` page faults.`,
      explanation: `Algorithm Walkthrough:
1. Maintain a set (or collection) representing the current pages residing in physical memory frames.
2. Maintain a FIFO queue to track the arrival order of pages.
3. For each incoming page reference:
   - If page is already in the set: it is a Page Hit (no fault).
   - If page is not in the set: it is a Page Fault! Increment fault count.
   - If capacity is full, dequeue the oldest page from the FIFO queue and remove it from the set.
   - Add the new page to both the set and queue.
Time Complexity: O(N) where N is number of references.
Space Complexity: O(capacity).`,
      difficulty: 'medium',
      codeConfig: {
        language: 'python',
        functionName: 'fifo_page_faults',
        starterCode: `def fifo_page_faults(pages, capacity):
    # Your implementation here
    # Return integer number of page faults
    pass
`,
        solutionCode: `def fifo_page_faults(pages, capacity):
    memory = set()
    queue = []
    faults = 0
    
    for page in pages:
        if page not in memory:
            faults += 1
            if len(memory) == capacity:
                oldest = queue.pop(0)
                memory.remove(oldest)
            memory.add(page)
            queue.append(page)
            
    return faults
`,
        testCases: [
          {
            id: 'tc-1',
            input: '[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 3',
            expectedOutput: '9',
            description: 'Standard 3-frame reference string',
          },
          {
            id: 'tc-2',
            input: '[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 4',
            expectedOutput: '7',
            description: '4-frame capacity test',
          },
          {
            id: 'tc-3',
            input: '[1, 1, 1, 1, 1], 2',
            expectedOutput: '1',
            description: 'Repeated identical page references',
          },
          {
            id: 'tc-4',
            input: '[1, 2, 3, 1, 2, 3], 3',
            expectedOutput: '3',
            description: 'Fits completely in memory after initial load',
          },
        ],
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(K) where K is capacity',
      },
      tags: ['Unit 4', 'Coding', 'Memory Management'],
    },

    // CODING QUESTION 2
    {
      id: 'q-code-403',
      unit: 'Unit 4: File Systems & Coding Algorithms',
      type: 'coding',
      title: 'Coding: CPU Burst Shortest Job First (SJF) Waiting Time',
      prompt: `Given a list of process execution burst times \`bursts\` (e.g. \`[6, 8, 7, 3]\`), write a function \`calculate_average_waiting_time(bursts)\` that calculates the average waiting time under non-preemptive Shortest Job First (SJF) scheduling where all processes arrive at time 0.

Output:
- Return the average waiting time rounded to 2 decimal places as a float.

Example:
For \`bursts = [6, 8, 7, 3]\`:
Sorted execution order: 3, 6, 7, 8
Waiting times:
P1: 0
P2: 3
P3: 3 + 6 = 9
P4: 3 + 6 + 7 = 16
Average = (0 + 3 + 9 + 16) / 4 = 28 / 4 = 7.0`,
      explanation: `Explanation & Proof of Optimality:
Under non-preemptive SJF with simultaneous arrivals, sorting processes by ascending burst time minimizes the sum of waiting times:
Wait(P_i) = Sum of all bursts for j < i.
Total wait = Sum(Wait(P_i)).
Dividing by len(bursts) gives the minimal average waiting time.`,
      difficulty: 'easy',
      codeConfig: {
        language: 'python',
        functionName: 'calculate_average_waiting_time',
        starterCode: `def calculate_average_waiting_time(bursts):
    # Sort bursts in ascending order (Shortest Job First)
    # Compute waiting time for each process and return average
    pass
`,
        solutionCode: `def calculate_average_waiting_time(bursts):
    if not bursts:
        return 0.0
    sorted_bursts = sorted(bursts)
    total_wait = 0
    current_wait = 0
    for b in sorted_bursts[:-1]:
        current_wait += b
        total_wait += current_wait
    return round(total_wait / len(bursts), 2)
`,
        testCases: [
          {
            id: 'tc-sjf-1',
            input: '[6, 8, 7, 3]',
            expectedOutput: '7.0',
            description: '4-process classic burst distribution',
          },
          {
            id: 'tc-sjf-2',
            input: '[4, 2, 8]',
            expectedOutput: '2.67',
            description: '3-process with decimal fraction average',
          },
          {
            id: 'tc-sjf-3',
            input: '[10]',
            expectedOutput: '0.0',
            description: 'Single process has 0 waiting time',
          },
        ],
        timeComplexity: 'O(N log N)',
        spaceComplexity: 'O(N)',
      },
      tags: ['Unit 4', 'Coding', 'Scheduling'],
    },

    // CODING QUESTION 3 (Unit 1: Deadlock Cycle Detection)
    {
      id: 'q-code-104',
      unit: 'Unit 1: Process Management & Concurrency',
      type: 'coding',
      title: 'Coding: Resource Allocation Graph Cycle Detection (Deadlock)',
      prompt: `In a single-unit resource system, a deadlock exists if and only if the Resource Allocation / Wait-For Graph contains a directed cycle.

Write a function \`has_deadlock_cycle(num_processes, edges)\` that detects whether a directed wait-for graph has a cycle.

Input:
- \`num_processes\`: Integer representing process IDs \`0\` to \`num_processes - 1\`.
- \`edges\`: List of directed pairs \`[u, v]\` indicating process \`u\` is waiting for process \`v\`.

Output:
- Return \`True\` if a deadlock cycle exists, \`False\` otherwise.

Example:
\`has_deadlock_cycle(3, [[0, 1], [1, 2], [2, 0]])\` => \`True\` (Cycle: 0 -> 1 -> 2 -> 0)`,
      explanation: `Algorithm (DFS Cycle Detection in Directed Graph):
1. Build adjacency list representation from edges.
2. Use 3-color DFS state:
   - 0 (UNVISITED)
   - 1 (VISITING / on current recursion stack)
   - 2 (VISITED / finished)
3. For each process node 0 to num_processes - 1:
   - If visiting an adjacent node currently marked as 1 (VISITING), a back-edge exists, indicating a directed cycle (deadlock!).
Time Complexity: O(V + E) where V is num_processes, E is edges.
Space Complexity: O(V + E).`,
      difficulty: 'medium',
      codeConfig: {
        language: 'python',
        functionName: 'has_deadlock_cycle',
        starterCode: `def has_deadlock_cycle(num_processes, edges):
    # Return True if a directed cycle exists, False otherwise
    pass
`,
        solutionCode: `def has_deadlock_cycle(num_processes, edges):
    adj = {i: [] for i in range(num_processes)}
    for u, v in edges:
        adj[u].append(v)
        
    state = [0] * num_processes  # 0=unvisited, 1=visiting, 2=visited
    
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return True
            if state[v] == 0:
                if dfs(v):
                    return True
        state[u] = 2
        return False
        
    for i in range(num_processes):
        if state[i] == 0:
            if dfs(i):
                return True
    return False
`,
        testCases: [
          {
            id: 'tc-dl-1',
            input: '3, [[0, 1], [1, 2], [2, 0]]',
            expectedOutput: 'True',
            description: '3-node simple circular wait cycle',
          },
          {
            id: 'tc-dl-2',
            input: '4, [[0, 1], [1, 2], [2, 3]]',
            expectedOutput: 'False',
            description: 'Linear dependency chain without cycle',
          },
          {
            id: 'tc-dl-3',
            input: '4, [[0, 1], [1, 2], [2, 0], [3, 1]]',
            expectedOutput: 'True',
            description: 'Sub-cycle with incoming branch',
          },
        ],
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
      },
      tags: ['Unit 1', 'Coding', 'Deadlocks', 'Graphs'],
    },

    // CODING QUESTION 4 (Unit 2: LRU Page Replacement)
    {
      id: 'q-code-204',
      unit: 'Unit 2: Memory Management & CPU Scheduling',
      type: 'coding',
      title: 'Coding: Least Recently Used (LRU) Page Faults',
      prompt: `Write a function \`lru_page_faults(pages, capacity)\` that simulates the Least Recently Used (LRU) page replacement algorithm.

Input:
- \`pages\`: List of page reference integers (e.g. \`[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]\`)
- \`capacity\`: Number of frames available in physical memory.

Output:
- Return the integer count of page faults that occur.

Example:
\`lru_page_faults([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 4)\` => \`6\` page faults.`,
      explanation: `Algorithm (LRU using Ordered Collection / Recency Map):
1. Maintain memory frames using a doubly-linked list or ordered tracking (in Python, a list or OrderedDict).
2. For each incoming page reference:
   - If page is already in memory: Hit! Move page to most recent position.
   - If page is not in memory: Fault! Increment faults count.
     - If memory is at full capacity: Evict the least recently used page.
     - Insert the new page as most recent.
Time Complexity: O(N * capacity).
Space Complexity: O(capacity).`,
      difficulty: 'medium',
      codeConfig: {
        language: 'python',
        functionName: 'lru_page_faults',
        starterCode: `def lru_page_faults(pages, capacity):
    # Return total integer page faults using LRU replacement
    pass
`,
        solutionCode: `def lru_page_faults(pages, capacity):
    frames = []
    faults = 0
    for page in pages:
        if page in frames:
            frames.remove(page)
            frames.append(page)
        else:
            faults += 1
            if len(frames) == capacity:
                frames.pop(0)
            frames.append(page)
    return faults
`,
        testCases: [
          {
            id: 'tc-lru-1',
            input: '[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 4',
            expectedOutput: '6',
            description: 'Classic textbook LRU 4-frame reference',
          },
          {
            id: 'tc-lru-2',
            input: '[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 3',
            expectedOutput: '10',
            description: '3-frame capacity with frequent evictions',
          },
          {
            id: 'tc-lru-3',
            input: '[2, 2, 2, 2], 2',
            expectedOutput: '1',
            description: 'Consecutive hits after first load',
          },
        ],
        timeComplexity: 'O(N * K)',
        spaceComplexity: 'O(K)',
      },
      tags: ['Unit 2', 'Coding', 'Virtual Memory', 'LRU'],
    },

    // CODING QUESTION 5 (Unit 4: Inode Direct & Single Indirect Block Allocation)
    {
      id: 'q-code-404',
      unit: 'Unit 4: File Systems & Coding Algorithms',
      type: 'coding',
      title: 'Coding: Unix Inode Data & Index Block Calculator',
      prompt: `In a Unix file system:
- Each disk block is \`block_size\` bytes (e.g. 4096 bytes / 4KB).
- An inode has **12 Direct Block Pointers**.
- If a file exceeds 12 direct blocks, a **Single Indirect Pointer** is used to allocate an additional index block containing pointers (each disk block pointer is 4 bytes).

Write a function \`calculate_total_blocks(file_size_bytes, block_size_bytes)\` that calculates the TOTAL number of disk blocks allocated to store the file (including data blocks AND any indirect index block needed).

Formula note:
- Number of direct data blocks supported: 12.
- Each block of size \`B\` can hold \`B // 4\` pointers in a single indirect block.
- Total blocks = \`data_blocks + (1 if indirect block needed else 0)\`.

Example:
For block size 4096:
A 48 KB file (49,152 bytes) needs 12 data blocks -> total 12 blocks (0 indirect).
A 52 KB file (53,248 bytes) needs 13 data blocks -> 12 direct + 1 indirect data block + 1 indirect index block = 14 total blocks!`,
      explanation: `Detailed Breakdown:
1. Data blocks needed = ceil(file_size_bytes / block_size_bytes).
2. If data_blocks <= 12: all fit in direct pointers. No extra index block is allocated -> Total = data_blocks.
3. If data_blocks > 12: 1 single indirect index block is allocated on disk -> Total = data_blocks + 1.
(For very large files beyond single indirect, double indirect blocks are added, but this covers direct + single indirect).`,
      difficulty: 'medium',
      codeConfig: {
        language: 'python',
        functionName: 'calculate_total_blocks',
        starterCode: `import math

def calculate_total_blocks(file_size_bytes, block_size_bytes):
    # Return total disk blocks (data blocks + index blocks)
    pass
`,
        solutionCode: `import math

def calculate_total_blocks(file_size_bytes, block_size_bytes):
    if file_size_bytes <= 0:
        return 0
    data_blocks = math.ceil(file_size_bytes / block_size_bytes)
    if data_blocks <= 12:
        return data_blocks
    else:
        # 12 direct + remaining data blocks + 1 single indirect index block
        return data_blocks + 1
`,
        testCases: [
          {
            id: 'tc-inode-1',
            input: '49152, 4096',
            expectedOutput: '12',
            description: 'Exactly 12 blocks (no indirect block needed)',
          },
          {
            id: 'tc-inode-2',
            input: '53248, 4096',
            expectedOutput: '14',
            description: '13 data blocks + 1 single indirect index block = 14',
          },
          {
            id: 'tc-inode-3',
            input: '0, 4096',
            expectedOutput: '0',
            description: 'Empty file requires 0 blocks',
          },
          {
            id: 'tc-inode-4',
            input: '1000, 4096',
            expectedOutput: '1',
            description: 'Small file fits in 1 direct data block',
          },
        ],
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
      },
      tags: ['Unit 4', 'Coding', 'File Systems', 'Inodes'],
    },
  ],
};
