// Question bank. One question per line:  Difficulty @@ Topic @@ Question @@ Answer
module.exports = {
  'C Programming': String.raw`
Easy@@Basics@@What is the difference between declaration and definition of a variable?@@A declaration tells the compiler the name and type. A definition also allocates storage. "extern int x;" only declares, "int x;" defines.
Easy@@Pointers@@What is a pointer?@@A variable that stores the memory address of another variable. & gives an address and * reads the value at an address.
Easy@@Memory@@What is the difference between malloc and calloc?@@malloc takes one size and leaves the memory uninitialised. calloc takes a count and an element size and fills the memory with zeros.
Medium@@Memory@@What is a dangling pointer?@@A pointer that still refers to memory which has been freed or has gone out of scope. Set it to NULL after free.
Medium@@Keywords@@What does the static keyword do inside a function?@@A static local variable is created once and keeps its value between calls, although it is visible only inside that function.
Medium@@Structures@@What is the difference between a structure and a union?@@Each member of a structure has its own storage. Members of a union share the same storage, so its size is at least that of the largest member.
Easy@@Strings@@Why does a C string need a null character?@@Functions such as strlen and printf find the end of a string by looking for '\0'. Without it they read past the array.
Hard@@Pointers@@What is the difference between const int *p and int * const p?@@const int *p cannot change the value through p but p may point elsewhere. int * const p cannot point elsewhere but may change the value.`,
  'C++': String.raw`
Easy@@Basics@@What is the difference between C and C++?@@C is procedural. C++ adds classes, objects, inheritance, polymorphism, templates, exceptions and the standard library.
Easy@@References@@How is a reference different from a pointer?@@A reference is another name for an existing object, must be initialised and cannot be reseated. A pointer can be null and can be changed.
Easy@@Classes@@What is a constructor and a destructor?@@A constructor initialises an object when it is created. A destructor releases its resources when it is destroyed.
Medium@@Polymorphism@@What is a virtual function?@@A member function that can be overridden so that the call is resolved at run time from the actual object type, even through a base pointer.
Medium@@STL@@What is the difference between vector and list?@@vector stores elements contiguously with O(1) random access. list is a doubly linked list with O(1) insertion at a known position but no random access.
Medium@@Memory@@What is the difference between new and malloc?@@new allocates and calls the constructor and returns a typed pointer. malloc only allocates raw bytes and returns void pointer.
Hard@@Classes@@Why should a base class destructor be virtual?@@Deleting a derived object through a base pointer without a virtual destructor is undefined behaviour and the derived cleanup may not run.
Hard@@Modern C++@@What is a smart pointer?@@An object that owns a pointer and frees it automatically. unique_ptr has one owner, shared_ptr counts owners, weak_ptr observes without owning.`,
  Java: String.raw`
Easy@@Basics@@What is the difference between JDK, JRE and JVM?@@The JVM runs bytecode. The JRE is the JVM plus libraries. The JDK is the development kit with the compiler and tools.
Easy@@Basics@@Why is Java called platform independent?@@Source is compiled to bytecode, which any system with a suitable JVM can run.
Easy@@Strings@@What is the difference between == and equals()?@@== compares references for objects. equals() compares content when the class overrides it, as String does.
Medium@@Collections@@How does a HashMap work?@@The key's hashCode chooses a bucket. Collisions are chained, and long chains become balanced trees. equals() finds the exact key.
Medium@@OOP@@What is the difference between an interface and an abstract class?@@A class can implement many interfaces but extend one class. An abstract class can hold instance state and constructors.
Medium@@Exceptions@@What is the difference between checked and unchecked exceptions?@@Checked exceptions must be caught or declared at compile time. Unchecked ones extend RuntimeException and need not be.
Medium@@Strings@@Why are Strings immutable in Java?@@It allows safe sharing through the string pool, thread safety, a cached hash code and protection of values such as file paths.
Hard@@Concurrency@@What does the synchronized keyword do?@@It lets only one thread at a time run the block or method guarded by the same monitor, and makes changes visible to other threads.`,
  Python: String.raw`
Easy@@Basics@@What is the difference between a list and a tuple?@@A list is mutable. A tuple is immutable and can be a dictionary key if its items are hashable.
Easy@@Basics@@Is Python compiled or interpreted?@@Source is first compiled to bytecode, which the Python virtual machine then interprets.
Easy@@Data types@@What are the main built-in collection types?@@list, tuple, set and dict.
Medium@@Functions@@What is a decorator?@@A function that takes a function and returns a new one that adds behaviour, applied with the @ syntax.
Medium@@Iteration@@What is a generator?@@A function that uses yield to produce values one at a time, keeping its state and saving memory.
Medium@@OOP@@What is the purpose of __init__?@@It initialises a newly created object. The object itself is created by __new__.
Medium@@Pitfalls@@Why is a mutable default argument risky?@@The default is created once when the function is defined, so changes carry over between calls. Use None and create the object inside.
Hard@@Concurrency@@What is the Global Interpreter Lock?@@A lock in standard CPython that lets one thread execute bytecode at a time. Use multiprocessing for CPU-bound work. Recent versions also offer a free-threaded build.`,
  'Data Structures and Algorithms': String.raw`
Easy@@Arrays and lists@@What is the difference between an array and a linked list?@@Arrays give O(1) index access but costly insertion. Linked lists give easy insertion at a known node but O(n) access.
Easy@@Stacks and queues@@Explain stack and queue.@@A stack is last in, first out, like undo. A queue is first in, first out, like a print queue.
Medium@@Searching@@How does binary search work?@@Compare with the middle of a sorted array and discard half each time. Time complexity is O(log n).
Medium@@Linked lists@@How do you detect a cycle in a linked list?@@Move one pointer by one node and another by two. If they meet, there is a cycle.
Hard@@Sorting@@Explain quicksort and its worst case.@@Partition around a pivot and sort both sides. Average O(n log n). Worst O(n squared) when pivots are consistently the smallest or largest.
Medium@@Hashing@@How are hash collisions handled?@@By chaining entries in the same bucket, or by open addressing, which probes for another free slot.
Medium@@Trees@@What is a binary search tree?@@A binary tree where smaller keys are in the left subtree and larger keys in the right. Operations take O(height).
Hard@@Dynamic programming@@When can dynamic programming be used?@@When a problem has optimal substructure and overlapping subproblems, so results can be stored and reused.
Medium@@Graphs@@What is the difference between BFS and DFS?@@BFS explores level by level with a queue and finds shortest paths in unweighted graphs. DFS goes deep using recursion or a stack.`,
  DBMS: String.raw`
Easy@@Keys@@What is the difference between a primary key and a unique key?@@A table has one primary key, which cannot be NULL. It can have several unique keys, which may allow NULL.
Easy@@Basics@@What is the difference between DBMS and RDBMS?@@An RDBMS stores data in related tables and supports keys and constraints. A DBMS is the general term.
Easy@@ER model@@What is a weak entity?@@An entity that cannot be identified by its own attributes and depends on an owner entity through an identifying relationship.
Medium@@Normalization@@Explain 1NF, 2NF and 3NF.@@1NF has atomic values. 2NF removes partial dependency on a composite key. 3NF removes transitive dependency.
Medium@@Transactions@@What are the ACID properties?@@Atomicity, Consistency, Isolation and Durability.
Hard@@Indexing@@How do indexes speed up queries and what do they cost?@@They let the database find rows without scanning everything, often with B-trees. They use storage and slow down writes.
Medium@@NoSQL@@When would you choose MongoDB over a relational database?@@For flexible or nested documents and easy horizontal scaling. Relational databases suit strongly related data and complex joins.
Hard@@Transactions@@What is a deadlock between transactions?@@Two transactions each hold a lock the other needs. The DBMS detects it and rolls one back.`,
  'Operating Systems': String.raw`
Easy@@Processes@@What is the difference between a process and a thread?@@A process has its own address space. Threads of one process share it and are cheaper to create and switch.
Easy@@Basics@@What is a kernel?@@The core of the operating system that manages the CPU, memory, devices and system calls.
Medium@@Deadlock@@What are the four conditions for deadlock?@@Mutual exclusion, hold and wait, no preemption and circular wait.
Medium@@Memory@@What is virtual memory?@@It gives each process its own large address space, keeping only needed pages in RAM and the rest on disk.
Medium@@Synchronization@@What is the difference between a mutex and a semaphore?@@A mutex is a lock owned by one thread. A semaphore is a counter that can allow several.
Hard@@Scheduling@@Compare round robin and shortest job first.@@Round robin gives each process a time slice and is fair. SJF gives the lowest average waiting time but can starve long jobs.
Hard@@Memory@@What is thrashing?@@The system spends most of its time swapping pages because processes do not have enough frames.
Easy@@Basics@@What is a context switch?@@Saving the state of one process or thread and loading another so the CPU can continue it.`,
  'Computer Networks': String.raw`
Easy@@Web@@What happens when you type a URL into a browser?@@DNS finds the IP address, a connection and TLS session are set up, an HTTP request is sent and the response is rendered.
Easy@@Transport@@What is the difference between TCP and UDP?@@TCP is connection oriented, ordered and reliable. UDP is connectionless and faster but gives no delivery guarantee.
Medium@@Models@@Name the seven layers of the OSI model.@@Physical, Data Link, Network, Transport, Session, Presentation and Application.
Easy@@Web@@What is the difference between HTTP and HTTPS?@@HTTPS runs HTTP over TLS, which encrypts the data and verifies the server.
Medium@@Transport@@What is the TCP three-way handshake?@@SYN from the client, SYN-ACK from the server and ACK from the client.
Medium@@Addressing@@What is subnetting?@@Dividing an IP network into smaller networks to use addresses well and limit broadcast traffic.
Easy@@Devices@@What is the difference between a switch and a router?@@A switch forwards frames within a network using MAC addresses. A router forwards packets between networks using IP addresses.
Medium@@Protocols@@What does ARP do?@@It finds the MAC address that belongs to an IP address on the local network.`,
  OOP: String.raw`
Easy@@Pillars@@What are the four pillars of OOP?@@Encapsulation, abstraction, inheritance and polymorphism.
Easy@@Basics@@What is the difference between a class and an object?@@A class is the blueprint. An object is an instance of it with its own state.
Medium@@Polymorphism@@Explain overloading and overriding.@@Overloading is the same name with different parameters, resolved at compile time. Overriding redefines an inherited method, resolved at run time.
Easy@@Encapsulation@@What is encapsulation?@@Keeping data and methods together and controlling access to the data through a public interface.
Easy@@Abstraction@@What is abstraction?@@Showing only what a user needs and hiding how it is done.
Medium@@Design@@Why is composition often preferred over inheritance?@@It couples classes less and lets behaviour be swapped without a deep class hierarchy.
Hard@@Design@@What are the SOLID principles?@@Single responsibility, Open-closed, Liskov substitution, Interface segregation and Dependency inversion.
Hard@@Inheritance@@What is the diamond problem?@@A class inherits from two classes that share a base, so it is unclear which copy to use. C++ solves it with virtual inheritance.`,
  SQL: String.raw`
Easy@@Commands@@What is the difference between DELETE, TRUNCATE and DROP?@@DELETE removes chosen rows. TRUNCATE removes all rows quickly. DROP removes the table itself.
Easy@@Clauses@@What is the difference between WHERE and HAVING?@@WHERE filters rows before grouping. HAVING filters groups after GROUP BY.
Medium@@Joins@@Explain INNER JOIN and LEFT JOIN.@@INNER JOIN returns matching rows only. LEFT JOIN returns every left row, with NULLs where there is no match.
Medium@@Queries@@How do you find the second highest salary?@@SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);
Easy@@Aggregation@@Name five aggregate functions.@@COUNT, SUM, AVG, MIN and MAX.
Medium@@Sets@@What is the difference between UNION and UNION ALL?@@UNION removes duplicate rows. UNION ALL keeps them and is faster.
Medium@@Constraints@@What is a foreign key?@@A column that refers to a primary or unique key in another table and keeps references valid.
Hard@@Window functions@@What is the difference between RANK and DENSE_RANK?@@After a tie, RANK leaves a gap in the numbering and DENSE_RANK does not.`,
  'Web Development': String.raw`
Easy@@Basics@@What are the roles of HTML, CSS and JavaScript?@@HTML gives structure, CSS gives style and JavaScript gives behaviour.
Easy@@APIs@@What is a REST API?@@An API that exposes resources through URLs and uses HTTP methods such as GET, POST, PUT and DELETE, without server-side session state in each request.
Medium@@React@@What is the virtual DOM?@@An in-memory description of the UI. React compares versions and updates only what changed in the real DOM.
Medium@@React@@What is useEffect used for?@@To synchronise a component with something outside React, such as a request or a timer, with optional cleanup.
Medium@@Security@@How does JWT authentication work?@@The server signs a token after login. The client sends it with each request and the server verifies the signature and expiry.
Hard@@Security@@What is CORS?@@A browser mechanism where a server states which other origins may read its responses.
Medium@@Express@@What is middleware?@@A function that receives req, res and next and can change the request, end it or pass it on.
Easy@@CSS@@What is the difference between flexbox and grid?@@Flexbox lays out in one dimension. Grid lays out rows and columns together.
Hard@@Security@@What is cross-site scripting and how do you prevent it?@@Attacker script runs in another user's page. Escape output, avoid injecting raw HTML and use a content security policy.`,
  'HR Interview': String.raw`
Easy@@Tell me about yourself@@Tell me about yourself.@@Use present, past, future in under two minutes: what you study, one or two relevant achievements and the role you want.
Medium@@Strengths and weaknesses@@What are your strengths?@@Name two relevant strengths and give a short example that proves each.
Medium@@Strengths and weaknesses@@What is your biggest weakness?@@Choose a real but manageable weakness and explain what you are doing to improve it.
Easy@@Career objectives@@Where do you see yourself in five years?@@Show a direction that fits the role and a wish to learn and take on responsibility.
Easy@@Career objectives@@Why do you want to join our company?@@Mention something specific about its work and connect it to your goals.
Medium@@Problem-solving situations@@Describe a time you solved a difficult problem.@@Use STAR: Situation, Task, Action and Result, with your own contribution.
Medium@@Problem-solving situations@@How do you handle a conflict in a team?@@Listen to each side, focus on the shared goal, agree a solution and give a real example.
Hard@@Problem-solving situations@@Tell me about a failure and what you learned.@@Own it, explain what you changed and show the better result afterwards.
Medium@@Career objectives@@Why should we hire you?@@Match your skills and attitude to the job description with evidence.`,
  'Logical Reasoning': String.raw`
Easy@@Series@@Find the next number: 2, 6, 12, 20, 30, ...@@42. The differences are 4, 6, 8, 10, 12.
Easy@@Series@@Find the next number: 3, 9, 27, 81, ...@@243. Each term is multiplied by 3.
Easy@@Analogy@@Book is to reading as fork is to ...?@@Eating. It is the object and the activity it is used for.
Medium@@Coding@@If CAT is coded as DBU, how is DOG coded?@@EPH. Each letter moves one place forward.
Medium@@Directions@@A person walks 3 km north and then 4 km east. How far are they from the start?@@5 km, by the Pythagoras theorem.
Medium@@Blood relations@@Pointing to a man, a girl says: he is the son of my grandfather's only son. Who is he to her?@@Her brother. The grandfather's only son is her father, taking him as the paternal grandfather.
Hard@@Puzzles@@You have 8 identical-looking balls and one is heavier. What is the minimum number of weighings on a balance?@@Two. Weigh 3 against 3, then narrow down within the heavier group or the remaining 2.
Medium@@Syllogism@@All roses are flowers. Some flowers fade quickly. Does it follow that some roses fade quickly?@@No. The flowers that fade quickly need not include any roses.`,
  'Quantitative Aptitude': String.raw`
Easy@@Speed@@A train travels 120 km in 2 hours. What is its speed in m/s?@@60 km/h, which is 50/3 or about 16.67 m/s.
Easy@@Percentage@@What is 15% of 240?@@36.
Medium@@Time and work@@A can finish a job in 10 days and B in 15 days. How long do they take together?@@6 days, since 1/10 + 1/15 = 1/6.
Medium@@Percentage@@A price rises 20% and then falls 20%. What is the net change?@@A 4% decrease, since 1.2 x 0.8 = 0.96.
Hard@@Probability@@Two dice are thrown. What is the probability that the sum is 8?@@5/36.
Medium@@Interest@@What is the simple interest on 5000 at 8% per year for 3 years?@@1200.
Medium@@Ratio@@Divide 450 in the ratio 2 : 3 : 4.@@100, 150 and 200.
Easy@@Average@@Find the average of 12, 18, 24 and 30.@@21.
Hard@@Profit and loss@@An item marked 25% above cost is sold at a 10% discount. What is the profit percent?@@12.5%, since 1.25 x 0.9 = 1.125.`,
  'Verbal Ability': String.raw`
Easy@@Synonyms@@Give a synonym of "abundant".@@Plentiful.
Easy@@Antonyms@@Give an antonym of "expand".@@Contract.
Easy@@Grammar@@Correct the sentence: She don't like coffee.@@She doesn't like coffee.
Medium@@Grammar@@Choose the correct form: Neither of the answers (is / are) right.@@"is", because neither is treated as singular in formal English.
Medium@@Idioms@@What does "to break the ice" mean?@@To start a conversation and ease tension.
Medium@@One word@@Give one word for a person who can speak many languages.@@Polyglot.
Hard@@Vocabulary@@What does "ephemeral" mean?@@Lasting a very short time.
Medium@@Prepositions@@Fill the blank: He is good ___ mathematics.@@at.`,
};
