/* Java + Python implementations, chapters 1–5 */
window.CODE = window.CODE || {};
window.C = window.C || function (slug, java, python) { window.CODE[slug] = { java: java.trim(), python: python.trim() }; };

/* ================= 01 Foundations ================= */
C('big-o', String.raw`
public class BigO {
    // O(1): one step regardless of n
    static int first(int[] a) { return a[0]; }

    // O(log n): halve the range each step (a must be sorted)
    static boolean halve(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) return true;
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        return false;
    }

    // O(n): touch every item once
    static long total(int[] a) {
        long s = 0;
        for (int v : a) s += v;
        return s;
    }

    // O(n^2): every pair
    static int pairs(int[] a) {
        int count = 0;
        for (int i = 0; i < a.length; i++)
            for (int j = 0; j < a.length; j++)
                if (a[i] == a[j]) count++;
        return count;
    }
}`, String.raw`
def first(a):              # O(1)
    return a[0]

def halve(a, x):           # O(log n), a sorted
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return True
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

def total(a):              # O(n)
    s = 0
    for v in a:
        s += v
    return s

def pairs(a):              # O(n^2)
    count = 0
    for x in a:
        for y in a:
            if x == y:
                count += 1
    return count`);

C('memory-pointers', String.raw`
public class Memory {
    static class Box { int value; Box(int v) { value = v; } }

    public static void main(String[] args) {
        int x = 42;                 // primitive: the value itself
        int[] a = {7, 3, 9, 5};     // reference to one contiguous block
        // a[i] is found by: base + i * 4 bytes  -> O(1)
        System.out.println(a[2]);   // 9

        Box p = new Box(9);         // p holds a reference (an address)
        Box q = p;                  // q points at the SAME object
        q.value = 10;
        System.out.println(p.value); // 10 - both see the change

        p = null;                   // points nowhere
        if (p != null) System.out.println(p.value); // always check first
    }
}`, String.raw`
x = 42                  # names are labels bound to objects
a = [7, 3, 9, 5]        # list stores references in a contiguous array
print(a[2])             # 9, O(1) by index

print(hex(id(a)))       # the object's identity (its address in CPython)

class Box:
    def __init__(self, v):
        self.value = v

p = Box(9)
q = p                   # q refers to the SAME object
q.value = 10
print(p.value)          # 10

p = None                # refers to nothing
if p is not None:
    print(p.value)`);

C('recursion', String.raw`
public class Recursion {
    static long fact(int n) {
        if (n <= 1) return 1;          // base case
        return n * fact(n - 1);        // recursive case
    }

    public static void main(String[] args) {
        System.out.println(fact(4));   // 24
    }
}`, String.raw`
def fact(n):
    if n <= 1:                 # base case
        return 1
    return n * fact(n - 1)     # recursive case

print(fact(4))                 # 24`);

C('divide-and-conquer', String.raw`
public class DivideAndConquer {
    static int maxOf(int[] a, int lo, int hi) {
        if (lo == hi) return a[lo];               // one item
        int mid = (lo + hi) / 2;
        int left = maxOf(a, lo, mid);             // divide
        int right = maxOf(a, mid + 1, hi);
        return Math.max(left, right);             // combine
    }

    public static void main(String[] args) {
        int[] a = {3, 8, 1, 9, 4, 7, 2, 6};
        System.out.println(maxOf(a, 0, a.length - 1)); // 9
    }
}`, String.raw`
def max_of(a, lo, hi):
    if lo == hi:                       # one item
        return a[lo]
    mid = (lo + hi) // 2
    left = max_of(a, lo, mid)          # divide
    right = max_of(a, mid + 1, hi)
    return max(left, right)            # combine

a = [3, 8, 1, 9, 4, 7, 2, 6]
print(max_of(a, 0, len(a) - 1))        # 9`);

/* ================= 02 Arrays & Strings ================= */
C('arrays', String.raw`
public class FixedArray {
    int[] data = new int[8];
    int size = 0;

    int read(int i) { return data[i]; }                 // O(1)

    void insert(int i, int x) {                         // O(n)
        if (size == data.length) throw new IllegalStateException("full");
        for (int j = size - 1; j >= i; j--) data[j + 1] = data[j]; // shift right
        data[i] = x;
        size++;
    }

    void remove(int i) {                                // O(n)
        for (int j = i; j < size - 1; j++) data[j] = data[j + 1];  // shift left
        size--;
    }
}`, String.raw`
class FixedArray:
    def __init__(self, capacity=8):
        self.data = [None] * capacity
        self.size = 0

    def read(self, i):                     # O(1)
        return self.data[i]

    def insert(self, i, x):                # O(n)
        if self.size == len(self.data):
            raise OverflowError("full")
        for j in range(self.size - 1, i - 1, -1):
            self.data[j + 1] = self.data[j]   # shift right
        self.data[i] = x
        self.size += 1

    def remove(self, i):                   # O(n)
        for j in range(i, self.size - 1):
            self.data[j] = self.data[j + 1]   # shift left
        self.size -= 1
        self.data[self.size] = None`);

C('dynamic-arrays', String.raw`
import java.util.Arrays;

public class DynamicArray {
    private int[] data = new int[1];
    private int size = 0;

    void push(int x) {
        if (size == data.length) {
            data = Arrays.copyOf(data, 2 * data.length);  // double + copy
        }
        data[size++] = x;
    }

    int get(int i) {
        if (i >= size) throw new IndexOutOfBoundsException();
        return data[i];
    }
    int size() { return size; }
}`, String.raw`
class DynamicArray:
    def __init__(self):
        self.data = [None]          # capacity 1
        self.size = 0

    def push(self, x):
        if self.size == len(self.data):
            new = [None] * (2 * len(self.data))   # double
            for i in range(self.size):            # copy
                new[i] = self.data[i]
            self.data = new
        self.data[self.size] = x
        self.size += 1

    def get(self, i):
        if i >= self.size:
            raise IndexError(i)
        return self.data[i]`);

C('two-pointers', String.raw`
public class TwoPointers {
    // a is sorted; returns indices or null
    static int[] pairSum(int[] a, int target) {
        int L = 0, R = a.length - 1;
        while (L < R) {
            int s = a[L] + a[R];
            if (s == target) return new int[]{L, R};
            if (s < target) L++;     // need bigger
            else R--;                // need smaller
        }
        return null;
    }
}`, String.raw`
def pair_sum(a, target):        # a is sorted
    L, R = 0, len(a) - 1
    while L < R:
        s = a[L] + a[R]
        if s == target:
            return L, R
        if s < target:
            L += 1              # need bigger
        else:
            R -= 1              # need smaller
    return None`);

C('sliding-window', String.raw`
import java.util.HashSet;
import java.util.Set;

public class SlidingWindow {
    static int longestUnique(String s) {
        Set<Character> seen = new HashSet<>();
        int L = 0, best = 0;
        for (int R = 0; R < s.length(); R++) {
            while (seen.contains(s.charAt(R))) {
                seen.remove(s.charAt(L));
                L++;
            }
            seen.add(s.charAt(R));
            best = Math.max(best, R - L + 1);
        }
        return best;
    }
}`, String.raw`
def longest_unique(s):
    seen = set()
    L = best = 0
    for R, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[L])
            L += 1
        seen.add(ch)
        best = max(best, R - L + 1)
    return best`);

C('prefix-sums', String.raw`
public class PrefixSums {
    final long[] P;

    PrefixSums(int[] a) {
        P = new long[a.length + 1];
        for (int i = 0; i < a.length; i++) P[i + 1] = P[i] + a[i];
    }

    // inclusive range [l, r]
    long rangeSum(int l, int r) { return P[r + 1] - P[l]; }
}`, String.raw`
class PrefixSums:
    def __init__(self, a):
        self.P = [0] * (len(a) + 1)
        for i, v in enumerate(a):
            self.P[i + 1] = self.P[i] + v

    def range_sum(self, l, r):     # inclusive
        return self.P[r + 1] - self.P[l]`);

C('maximum-subarray', String.raw`
public class Kadane {
    static int maxSub(int[] a) {
        int cur = a[0], best = a[0];
        for (int i = 1; i < a.length; i++) {
            cur = Math.max(a[i], cur + a[i]);   // extend or restart
            best = Math.max(best, cur);
        }
        return best;
    }
}`, String.raw`
def max_sub(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)    # extend or restart
        best = max(best, cur)
    return best`);

C('merge-intervals', String.raw`
import java.util.*;

public class MergeIntervals {
    static List<int[]> merge(int[][] iv) {
        Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] cur : iv) {
            if (!out.isEmpty() && cur[0] <= out.get(out.size() - 1)[1]) {
                int[] last = out.get(out.size() - 1);
                last[1] = Math.max(last[1], cur[1]);       // overlap
            } else {
                out.add(new int[]{cur[0], cur[1]});
            }
        }
        return out;
    }
}`, String.raw`
def merge(iv):
    iv.sort(key=lambda x: x[0])
    out = []
    for s, e in iv:
        if out and s <= out[-1][1]:          # overlap
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`);

C('pattern-matching', String.raw`
public class NaiveSearch {
    static int find(String text, String pat) {
        int n = text.length(), m = pat.length();
        for (int s = 0; s <= n - m; s++) {          // every shift
            int j = 0;
            while (j < m && text.charAt(s + j) == pat.charAt(j)) j++;
            if (j == m) return s;
        }
        return -1;
    }
}`, String.raw`
def find(text, pat):
    n, m = len(text), len(pat)
    for s in range(n - m + 1):         # every shift
        j = 0
        while j < m and text[s + j] == pat[j]:
            j += 1
        if j == m:
            return s
    return -1`);

C('kmp-search', String.raw`
import java.util.*;

public class KMP {
    static int[] lps(String p) {
        int[] lps = new int[p.length()];
        for (int i = 1, len = 0; i < p.length(); ) {
            if (p.charAt(i) == p.charAt(len)) lps[i++] = ++len;
            else if (len > 0) len = lps[len - 1];
            else lps[i++] = 0;
        }
        return lps;
    }

    static List<Integer> search(String text, String pat) {
        int[] lps = lps(pat);
        List<Integer> res = new ArrayList<>();
        int j = 0;
        for (int i = 0; i < text.length(); i++) {
            while (j > 0 && text.charAt(i) != pat.charAt(j)) j = lps[j - 1]; // fall back
            if (text.charAt(i) == pat.charAt(j)) j++;
            if (j == pat.length()) { res.add(i - j + 1); j = lps[j - 1]; }
        }
        return res;
    }
}`, String.raw`
def build_lps(p):
    lps = [0] * len(p)
    length, i = 0, 1
    while i < len(p):
        if p[i] == p[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length:
            length = lps[length - 1]
        else:
            i += 1
    return lps

def kmp_search(text, pat):
    lps, res, j = build_lps(pat), [], 0
    for i, ch in enumerate(text):
        while j and ch != pat[j]:
            j = lps[j - 1]              # fall back
        if ch == pat[j]:
            j += 1
        if j == len(pat):
            res.append(i - j + 1)
            j = lps[j - 1]
    return res`);

C('2d-arrays', String.raw`
import java.util.*;

public class Grid {
    static int index(int i, int j, int cols) { return i * cols + j; } // row-major

    static List<Integer> spiral(int[][] g) {
        List<Integer> out = new ArrayList<>();
        int top = 0, bot = g.length - 1, left = 0, right = g[0].length - 1;
        while (top <= bot && left <= right) {
            for (int j = left; j <= right; j++) out.add(g[top][j]);
            top++;
            for (int i = top; i <= bot; i++) out.add(g[i][right]);
            right--;
            if (top <= bot) { for (int j = right; j >= left; j--) out.add(g[bot][j]); bot--; }
            if (left <= right) { for (int i = bot; i >= top; i--) out.add(g[i][left]); left++; }
        }
        return out;
    }
}`, String.raw`
def index(i, j, cols):         # row-major
    return i * cols + j

def spiral(g):
    out = []
    top, bot, left, right = 0, len(g) - 1, 0, len(g[0]) - 1
    while top <= bot and left <= right:
        for j in range(left, right + 1):
            out.append(g[top][j])
        top += 1
        for i in range(top, bot + 1):
            out.append(g[i][right])
        right -= 1
        if top <= bot:
            for j in range(right, left - 1, -1):
                out.append(g[bot][j])
            bot -= 1
        if left <= right:
            for i in range(bot, top - 1, -1):
                out.append(g[i][left])
            left += 1
    return out`);

/* ================= 03 Linked Lists ================= */
C('singly-linked-lists', String.raw`
public class SinglyLinkedList {
    static class Node { int value; Node next; Node(int v) { value = v; } }
    Node head;

    void walk() {
        for (Node cur = head; cur != null; cur = cur.next) System.out.print(cur.value + " ");
    }
    void pushFront(int x) { Node n = new Node(x); n.next = head; head = n; }

    void insertAfter(Node p, int x) {
        Node n = new Node(x);
        n.next = p.next;      // order matters!
        p.next = n;
    }
    void removeAfter(Node p) {
        if (p.next != null) p.next = p.next.next;
    }
}`, String.raw`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def walk(self):
        cur = self.head
        while cur:
            print(cur.value, end=" ")
            cur = cur.next

    def push_front(self, x):
        self.head = Node(x, self.head)

    def insert_after(self, p, x):
        p.next = Node(x, p.next)

    def remove_after(self, p):
        if p.next:
            p.next = p.next.next`);

C('doubly-linked-lists', String.raw`
public class DoublyLinkedList {
    static class Node { int value; Node prev, next; Node(int v) { value = v; } }
    // sentinels avoid null checks at the ends
    final Node head = new Node(0), tail = new Node(0);
    DoublyLinkedList() { head.next = tail; tail.prev = head; }

    Node insertAfter(Node a, int x) {
        Node b = a.next, n = new Node(x);
        n.prev = a; n.next = b;
        a.next = n; b.prev = n;
        return n;
    }
    void remove(Node n) {          // O(1), no search needed
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }
}`, String.raw`
class Node:
    def __init__(self, value=None):
        self.value, self.prev, self.next = value, None, None

class DoublyLinkedList:
    def __init__(self):
        self.head, self.tail = Node(), Node()   # sentinels
        self.head.next, self.tail.prev = self.tail, self.head

    def insert_after(self, a, x):
        b, n = a.next, Node(x)
        n.prev, n.next = a, b
        a.next = b.prev = n
        return n

    def remove(self, n):                        # O(1)
        n.prev.next = n.next
        n.next.prev = n.prev`);

C('fast-slow-pointers', String.raw`
public class FastSlow {
    static class Node { int value; Node next; Node(int v) { value = v; } }

    static Node middle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }

    static boolean hasCycle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`, String.raw`
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`);

C('reversing-a-list', String.raw`
public class ReverseList {
    static class Node { int value; Node next; Node(int v) { value = v; } }

    static Node reverse(Node head) {
        Node prev = null, cur = head;
        while (cur != null) {
            Node nxt = cur.next;   // save the rest
            cur.next = prev;       // flip
            prev = cur;
            cur = nxt;
        }
        return prev;               // new head
    }
}`, String.raw`
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # save the rest
        cur.next = prev     # flip
        prev, cur = cur, nxt
    return prev             # new head`);

C('merging-sorted-lists', String.raw`
public class MergeLists {
    static class Node { int value; Node next; Node(int v) { value = v; } }

    static Node merge(Node a, Node b) {
        Node dummy = new Node(0), tail = dummy;
        while (a != null && b != null) {
            if (a.value <= b.value) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;   // leftovers
        return dummy.next;
    }
}`, String.raw`
def merge(a, b):
    dummy = tail = Node(0)
    while a and b:
        if a.value <= b.value:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b          # leftovers
    return dummy.next`);

C('lru-cache', String.raw`
import java.util.HashMap;
import java.util.Map;

public class LRUCache {
    static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0); // head side = MRU

    LRUCache(int capacity) { cap = capacity; head.next = tail; tail.prev = head; }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;            // miss
        unlink(n); addFront(n);              // most recently used
        return n.val;
    }

    void put(int key, int val) {
        Node n = map.get(key);
        if (n != null) { n.val = val; unlink(n); addFront(n); return; }
        if (map.size() == cap) {             // evict least recently used
            Node lru = tail.prev;
            unlink(lru); map.remove(lru.key);
        }
        n = new Node(key, val);
        addFront(n); map.put(key, n);
    }
}`, String.raw`
from collections import OrderedDict

class LRUCache:
    # OrderedDict is a hash map + doubly linked list internally
    def __init__(self, capacity):
        self.cap = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1                       # miss
        self.data.move_to_end(key)          # most recently used
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        elif len(self.data) == self.cap:
            self.data.popitem(last=False)   # evict LRU
        self.data[key] = value`);

/* ================= 04 Stacks & Queues ================= */
C('stacks', String.raw`
import java.util.ArrayDeque;
import java.util.Deque;

public class StackDemo {
    public static void main(String[] args) {
        Deque<Integer> st = new ArrayDeque<>();   // preferred over java.util.Stack
        st.push(3); st.push(7); st.push(1);
        System.out.println(st.pop());    // 1
        System.out.println(st.peek());   // 7
        st.push(9);
        System.out.println(st.isEmpty()); // false
    }
}`, String.raw`
st = []             # a Python list works as a stack
st.append(3)
st.append(7)
st.append(1)
print(st.pop())     # 1
print(st[-1])       # 7 (peek)
st.append(9)
print(len(st) == 0) # False`);

C('balanced-brackets', String.raw`
import java.util.ArrayDeque;
import java.util.Deque;

public class Brackets {
    static boolean balanced(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') st.push(ch);
            else {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ((ch == ')' && open != '(') || (ch == ']' && open != '[') || (ch == '}' && open != '{'))
                    return false;
            }
        }
        return st.isEmpty();
    }
}`, String.raw`
def balanced(s):
    match = {')': '(', ']': '[', '}': '{'}
    st = []
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != match[ch]:
            return False
    return not st`);

C('queues', String.raw`
import java.util.ArrayDeque;
import java.util.Queue;

public class QueueDemo {
    public static void main(String[] args) {
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(5); q.offer(8); q.offer(2);   // enqueue at rear
        System.out.println(q.poll());         // 5  (dequeue from front)
        q.offer(6);
        System.out.println(q.peek());         // 8
        System.out.println(q.size());         // 3
    }
}`, String.raw`
from collections import deque

q = deque()
q.append(5)          # enqueue at rear
q.append(8)
q.append(2)
print(q.popleft())   # 5  (dequeue from front, O(1))
q.append(6)
print(q[0])          # 8
print(len(q))        # 3
# avoid list.pop(0): it shifts every element, O(n)`);

C('circular-buffer', String.raw`
public class CircularBuffer {
    private final int[] data;
    private int head = 0, tail = 0, count = 0;

    CircularBuffer(int cap) { data = new int[cap]; }

    boolean enqueue(int x) {
        if (count == data.length) return false;      // full
        data[tail] = x;
        tail = (tail + 1) % data.length;
        count++;
        return true;
    }

    int dequeue() {
        if (count == 0) throw new IllegalStateException("empty");
        int x = data[head];
        head = (head + 1) % data.length;
        count--;
        return x;
    }
}`, String.raw`
class CircularBuffer:
    def __init__(self, cap):
        self.data = [None] * cap
        self.head = self.tail = self.count = 0

    def enqueue(self, x):
        if self.count == len(self.data):
            return False                       # full
        self.data[self.tail] = x
        self.tail = (self.tail + 1) % len(self.data)
        self.count += 1
        return True

    def dequeue(self):
        if self.count == 0:
            raise IndexError("empty")
        x = self.data[self.head]
        self.head = (self.head + 1) % len(self.data)
        self.count -= 1
        return x`);

C('deques', String.raw`
import java.util.ArrayDeque;
import java.util.Deque;

public class DequeDemo {
    public static void main(String[] args) {
        Deque<Integer> d = new ArrayDeque<>();
        d.addLast(5);
        d.addFirst(3);
        d.addLast(8);
        d.addFirst(1);                     // [1, 3, 5, 8]
        System.out.println(d.pollLast());  // 8
        System.out.println(d.pollFirst()); // 1
        System.out.println(d);             // [3, 5]
    }
}`, String.raw`
from collections import deque

d = deque()
d.append(5)
d.appendleft(3)
d.append(8)
d.appendleft(1)       # deque([1, 3, 5, 8])
print(d.pop())        # 8
print(d.popleft())    # 1
print(d)              # deque([3, 5])`);

C('monotonic-stack', String.raw`
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class NextGreater {
    static int[] nextGreater(int[] a) {
        int[] ans = new int[a.length];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();   // indices, values decreasing
        for (int i = 0; i < a.length; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i]) ans[st.pop()] = a[i];
            st.push(i);
        }
        return ans;
    }
}`, String.raw`
def next_greater(a):
    ans = [-1] * len(a)
    st = []                         # indices, values decreasing
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            ans[st.pop()] = x
        st.append(i)
    return ans`);

C('monotonic-queue', String.raw`
import java.util.ArrayDeque;
import java.util.Deque;

public class WindowMax {
    static int[] windowMax(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();    // indices, values decreasing
        for (int i = 0; i < a.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() == i - k) dq.pollFirst();   // left window
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.addLast(i);
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }
}`, String.raw`
from collections import deque

def window_max(a, k):
    dq, out = deque(), []           # indices, values decreasing
    for i, x in enumerate(a):
        if dq and dq[0] == i - k:   # left the window
            dq.popleft()
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(a[dq[0]])
    return out`);

/* ================= 05 Hashing ================= */
C('hash-tables', String.raw`
import java.util.LinkedList;

public class HashTable {
    static class Entry { String key; int val; Entry(String k, int v) { key = k; val = v; } }
    private final LinkedList<Entry>[] buckets;

    @SuppressWarnings("unchecked")
    HashTable(int m) {
        buckets = new LinkedList[m];
        for (int i = 0; i < m; i++) buckets[i] = new LinkedList<>();
    }

    private int hash(String key) {
        int sum = 0;
        for (char c : key.toCharArray()) sum += c;
        return sum % buckets.length;
    }

    void put(String key, int val) {
        for (Entry e : buckets[hash(key)]) if (e.key.equals(key)) { e.val = val; return; }
        buckets[hash(key)].add(new Entry(key, val));
    }

    Integer get(String key) {
        for (Entry e : buckets[hash(key)]) if (e.key.equals(key)) return e.val;
        return null;
    }
}`, String.raw`
class HashTable:
    def __init__(self, m=7):
        self.buckets = [[] for _ in range(m)]

    def _hash(self, key):
        return sum(ord(c) for c in key) % len(self.buckets)

    def put(self, key, val):
        bucket = self.buckets[self._hash(key)]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = val
                return
        bucket.append([key, val])

    def get(self, key):
        for k, v in self.buckets[self._hash(key)]:
            if k == key:
                return v
        return None`);

C('collision-handling', String.raw`
public class LinearProbing {
    private final Integer[] table;
    LinearProbing(int m) { table = new Integer[m]; }

    boolean insert(int k) {
        int m = table.length, i = k % m;
        for (int tries = 0; tries < m; tries++) {
            if (table[i] == null) { table[i] = k; return true; }
            i = (i + 1) % m;          // probe next slot
        }
        return false;                 // table full
    }

    boolean contains(int k) {
        int m = table.length, i = k % m;
        for (int tries = 0; tries < m && table[i] != null; tries++) {
            if (table[i] == k) return true;
            i = (i + 1) % m;
        }
        return false;
    }
}
// Chaining: keep a List per bucket and append on collision (see Hash Tables).`, String.raw`
class LinearProbing:
    def __init__(self, m=7):
        self.table = [None] * m

    def insert(self, k):
        m = len(self.table)
        i = k % m
        for _ in range(m):
            if self.table[i] is None:
                self.table[i] = k
                return True
            i = (i + 1) % m          # probe next slot
        return False                 # full

    def contains(self, k):
        m = len(self.table)
        i = k % m
        for _ in range(m):
            if self.table[i] is None:
                return False
            if self.table[i] == k:
                return True
            i = (i + 1) % m
        return False

# Chaining: buckets = [[] for _ in range(m)]; buckets[k % m].append(k)`);

C('resizing-rehashing', String.raw`
import java.util.ArrayList;
import java.util.List;

public class ResizingSet {
    private List<List<Integer>> b = newBuckets(4);
    private int size = 0;

    private static List<List<Integer>> newBuckets(int m) {
        List<List<Integer>> l = new ArrayList<>();
        for (int i = 0; i < m; i++) l.add(new ArrayList<>());
        return l;
    }

    void add(int k) {
        b.get(k % b.size()).add(k);
        size++;
        if ((double) size / b.size() > 0.75) resize();
    }

    private void resize() {
        List<List<Integer>> old = b;
        b = newBuckets(old.size() * 2);
        for (List<Integer> chain : old)
            for (int k : chain) b.get(k % b.size()).add(k);   // rehash every key
    }
}`, String.raw`
class ResizingSet:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.size = 0

    def add(self, k):
        self.buckets[k % len(self.buckets)].append(k)
        self.size += 1
        if self.size / len(self.buckets) > 0.75:
            self._resize()

    def _resize(self):
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old))]
        for chain in old:
            for k in chain:                       # rehash every key
                self.buckets[k % len(self.buckets)].append(k)`);

C('sets-maps', String.raw`
import java.util.HashMap;
import java.util.Map;

public class TwoSum {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();   // value -> index
        for (int i = 0; i < a.length; i++) {
            int need = target - a[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(a[i], i);
        }
        return null;
    }
}`, String.raw`
def two_sum(a, target):
    seen = {}                       # value -> index
    for i, x in enumerate(a):
        need = target - x
        if need in seen:
            return seen[need], i
        seen[x] = i
    return None`);

C('bloom-filters', String.raw`
import java.util.BitSet;

public class BloomFilter {
    private final BitSet bits;
    private final int m;

    BloomFilter(int m) { this.m = m; bits = new BitSet(m); }

    private int h1(String s) { int h = 0; for (char c : s.toCharArray()) h += c; return h % m; }
    private int h2(String s) { int h = 7; for (char c : s.toCharArray()) h = (h * 31 + c) % 1009; return h % m; }

    void add(String s) { bits.set(h1(s)); bits.set(h2(s)); }

    boolean mightContain(String s) {      // false = definitely not; true = maybe
        return bits.get(h1(s)) && bits.get(h2(s));
    }
}`, String.raw`
class BloomFilter:
    def __init__(self, m=16):
        self.m = m
        self.bits = [0] * m

    def _h1(self, s):
        return sum(map(ord, s)) % self.m

    def _h2(self, s):
        h = 7
        for c in s:
            h = (h * 31 + ord(c)) % 1009
        return h % self.m

    def add(self, s):
        self.bits[self._h1(s)] = self.bits[self._h2(s)] = 1

    def might_contain(self, s):      # False = definitely not, True = maybe
        return bool(self.bits[self._h1(s)] and self.bits[self._h2(s)])`);
