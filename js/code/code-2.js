/* Java + Python implementations, chapters 6–8 */
window.CODE = window.CODE || {};
window.C = window.C || function (slug, java, python) { window.CODE[slug] = { java: java.trim(), python: python.trim() }; };

/* ================= 06 Trees ================= */
C('binary-trees', String.raw`
public class BinaryTree {
    static class Node {
        int value; Node left, right;
        Node(int v) { value = v; }
    }

    static int height(Node n) {
        if (n == null) return -1;
        return 1 + Math.max(height(n.left), height(n.right));
    }

    static int size(Node n) {
        return n == null ? 0 : 1 + size(n.left) + size(n.right);
    }

    static boolean isLeaf(Node n) { return n.left == null && n.right == null; }
}`, String.raw`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def height(n):
    if n is None:
        return -1
    return 1 + max(height(n.left), height(n.right))

def size(n):
    return 0 if n is None else 1 + size(n.left) + size(n.right)

def is_leaf(n):
    return n.left is None and n.right is None`);

C('tree-traversals', String.raw`
import java.util.*;

public class Traversals {
    static class Node { int value; Node left, right; Node(int v) { value = v; } }

    static void preorder(Node n, List<Integer> out) {
        if (n == null) return;
        out.add(n.value); preorder(n.left, out); preorder(n.right, out);
    }
    static void inorder(Node n, List<Integer> out) {
        if (n == null) return;
        inorder(n.left, out); out.add(n.value); inorder(n.right, out);
    }
    static void postorder(Node n, List<Integer> out) {
        if (n == null) return;
        postorder(n.left, out); postorder(n.right, out); out.add(n.value);
    }
    static List<Integer> levelOrder(Node root) {
        List<Integer> out = new ArrayList<>();
        Queue<Node> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            Node n = q.poll();
            out.add(n.value);
            if (n.left != null) q.add(n.left);
            if (n.right != null) q.add(n.right);
        }
        return out;
    }
}`, String.raw`
from collections import deque

def preorder(n, out):
    if n:
        out.append(n.value); preorder(n.left, out); preorder(n.right, out)

def inorder(n, out):
    if n:
        inorder(n.left, out); out.append(n.value); inorder(n.right, out)

def postorder(n, out):
    if n:
        postorder(n.left, out); postorder(n.right, out); out.append(n.value)

def level_order(root):
    out, q = [], deque([root] if root else [])
    while q:
        n = q.popleft()
        out.append(n.value)
        if n.left:
            q.append(n.left)
        if n.right:
            q.append(n.right)
    return out`);

C('lowest-common-ancestor', String.raw`
public class LCA {
    static class Node { int value; Node left, right; Node(int v) { value = v; } }

    static Node lca(Node n, Node p, Node q) {
        if (n == null || n == p || n == q) return n;
        Node L = lca(n.left, p, q);
        Node R = lca(n.right, p, q);
        if (L != null && R != null) return n;   // split point
        return L != null ? L : R;
    }

    // In a BST we can just walk down: O(h)
    static Node lcaBST(Node n, int p, int q) {
        while (n != null) {
            if (p < n.value && q < n.value) n = n.left;
            else if (p > n.value && q > n.value) n = n.right;
            else return n;
        }
        return null;
    }
}`, String.raw`
def lca(n, p, q):
    if n is None or n is p or n is q:
        return n
    L = lca(n.left, p, q)
    R = lca(n.right, p, q)
    if L and R:
        return n               # split point
    return L or R

def lca_bst(n, p, q):          # values; O(h)
    while n:
        if p < n.value and q < n.value:
            n = n.left
        elif p > n.value and q > n.value:
            n = n.right
        else:
            return n
    return None`);

C('binary-search-trees', String.raw`
public class BST {
    static class Node { int value; Node left, right; Node(int v) { value = v; } }
    Node root;

    Node search(int x) {
        Node n = root;
        while (n != null) {
            if (x == n.value) return n;
            n = x < n.value ? n.left : n.right;
        }
        return null;
    }

    void insert(int x) { root = insert(root, x); }
    private Node insert(Node n, int x) {
        if (n == null) return new Node(x);     // fell off: attach here
        if (x < n.value) n.left = insert(n.left, x);
        else if (x > n.value) n.right = insert(n.right, x);
        return n;
    }
}`, String.raw`
class BST:
    def __init__(self):
        self.root = None

    def search(self, x):
        n = self.root
        while n:
            if x == n.value:
                return n
            n = n.left if x < n.value else n.right
        return None

    def insert(self, x):
        self.root = self._insert(self.root, x)

    def _insert(self, n, x):
        if n is None:
            return Node(x)                # fell off: attach here
        if x < n.value:
            n.left = self._insert(n.left, x)
        elif x > n.value:
            n.right = self._insert(n.right, x)
        return n`);

C('bst-deletion', String.raw`
public class BSTDelete {
    static class Node { int value; Node left, right; Node(int v) { value = v; } }

    static Node delete(Node n, int x) {
        if (n == null) return null;
        if (x < n.value) n.left = delete(n.left, x);
        else if (x > n.value) n.right = delete(n.right, x);
        else {
            if (n.left == null) return n.right;     // leaf or one child
            if (n.right == null) return n.left;
            Node s = n.right;                       // two children:
            while (s.left != null) s = s.left;      // in-order successor
            n.value = s.value;
            n.right = delete(n.right, s.value);
        }
        return n;
    }
}`, String.raw`
def delete(n, x):
    if n is None:
        return None
    if x < n.value:
        n.left = delete(n.left, x)
    elif x > n.value:
        n.right = delete(n.right, x)
    else:
        if n.left is None:            # leaf or one child
            return n.right
        if n.right is None:
            return n.left
        s = n.right                   # two children: successor
        while s.left:
            s = s.left
        n.value = s.value
        n.right = delete(n.right, s.value)
    return n`);

C('balanced-trees', String.raw`
public class AVL {
    static class Node { int key, h = 1; Node left, right; Node(int k) { key = k; } }

    static int h(Node n) { return n == null ? 0 : n.h; }
    static void fix(Node n) { n.h = 1 + Math.max(h(n.left), h(n.right)); }
    static int balance(Node n) { return h(n.left) - h(n.right); }

    static Node rotateLeft(Node x) {
        Node y = x.right; x.right = y.left; y.left = x;
        fix(x); fix(y); return y;
    }
    static Node rotateRight(Node y) {
        Node x = y.left; y.left = x.right; x.right = y;
        fix(y); fix(x); return x;
    }

    static Node insert(Node n, int k) {
        if (n == null) return new Node(k);
        if (k < n.key) n.left = insert(n.left, k);
        else if (k > n.key) n.right = insert(n.right, k);
        else return n;
        fix(n);
        int b = balance(n);
        if (b > 1 && k < n.left.key) return rotateRight(n);                    // LL
        if (b < -1 && k > n.right.key) return rotateLeft(n);                   // RR
        if (b > 1) { n.left = rotateLeft(n.left); return rotateRight(n); }     // LR
        if (b < -1) { n.right = rotateRight(n.right); return rotateLeft(n); }  // RL
        return n;
    }
}`, String.raw`
class AVLNode:
    def __init__(self, key):
        self.key, self.h, self.left, self.right = key, 1, None, None

def h(n): return n.h if n else 0
def fix(n): n.h = 1 + max(h(n.left), h(n.right))
def balance(n): return h(n.left) - h(n.right)

def rotate_left(x):
    y = x.right
    x.right, y.left = y.left, x
    fix(x); fix(y)
    return y

def rotate_right(y):
    x = y.left
    y.left, x.right = x.right, y
    fix(y); fix(x)
    return x

def insert(n, k):
    if n is None:
        return AVLNode(k)
    if k < n.key:
        n.left = insert(n.left, k)
    elif k > n.key:
        n.right = insert(n.right, k)
    else:
        return n
    fix(n)
    b = balance(n)
    if b > 1 and k < n.left.key:
        return rotate_right(n)                  # LL
    if b < -1 and k > n.right.key:
        return rotate_left(n)                   # RR
    if b > 1:
        n.left = rotate_left(n.left)            # LR
        return rotate_right(n)
    if b < -1:
        n.right = rotate_right(n.right)         # RL
        return rotate_left(n)
    return n`);

C('tries', String.raw`
import java.util.HashMap;
import java.util.Map;

public class Trie {
    static class Node { Map<Character, Node> kids = new HashMap<>(); boolean isWord; }
    private final Node root = new Node();

    void insert(String word) {
        Node n = root;
        for (char ch : word.toCharArray()) n = n.kids.computeIfAbsent(ch, c -> new Node());
        n.isWord = true;
    }

    private Node walk(String s) {
        Node n = root;
        for (char ch : s.toCharArray()) {
            n = n.kids.get(ch);
            if (n == null) return null;
        }
        return n;
    }

    boolean contains(String word) { Node n = walk(word); return n != null && n.isWord; }
    boolean startsWith(String prefix) { return walk(prefix) != null; }
}`, String.raw`
class Trie:
    def __init__(self):
        self.root = {}            # nested dicts; '$' marks a word end

    def insert(self, word):
        n = self.root
        for ch in word:
            n = n.setdefault(ch, {})
        n['$'] = True

    def _walk(self, s):
        n = self.root
        for ch in s:
            if ch not in n:
                return None
            n = n[ch]
        return n

    def contains(self, word):
        n = self._walk(word)
        return n is not None and '$' in n

    def starts_with(self, prefix):
        return self._walk(prefix) is not None`);

C('segment-trees', String.raw`
public class SegmentTree {
    private final int n;
    private final long[] t;

    SegmentTree(int[] a) { n = a.length; t = new long[4 * n]; build(a, 1, 0, n - 1); }

    private void build(int[] a, int node, int l, int r) {
        if (l == r) { t[node] = a[l]; return; }
        int m = (l + r) / 2;
        build(a, 2 * node, l, m); build(a, 2 * node + 1, m + 1, r);
        t[node] = t[2 * node] + t[2 * node + 1];
    }

    long query(int ql, int qr) { return query(1, 0, n - 1, ql, qr); }
    private long query(int node, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;                 // no overlap
        if (ql <= l && r <= qr) return t[node];         // fully inside
        int m = (l + r) / 2;
        return query(2 * node, l, m, ql, qr) + query(2 * node + 1, m + 1, r, ql, qr);
    }

    void update(int i, int x) { update(1, 0, n - 1, i, x); }
    private void update(int node, int l, int r, int i, int x) {
        if (l == r) { t[node] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * node, l, m, i, x); else update(2 * node + 1, m + 1, r, i, x);
        t[node] = t[2 * node] + t[2 * node + 1];
    }
}`, String.raw`
class SegmentTree:
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * (4 * self.n)
        self._build(a, 1, 0, self.n - 1)

    def _build(self, a, node, l, r):
        if l == r:
            self.t[node] = a[l]
            return
        m = (l + r) // 2
        self._build(a, 2 * node, l, m)
        self._build(a, 2 * node + 1, m + 1, r)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]

    def query(self, ql, qr, node=1, l=0, r=None):
        if r is None:
            r = self.n - 1
        if qr < l or r < ql:
            return 0                       # no overlap
        if ql <= l and r <= qr:
            return self.t[node]            # fully inside
        m = (l + r) // 2
        return (self.query(ql, qr, 2 * node, l, m) +
                self.query(ql, qr, 2 * node + 1, m + 1, r))

    def update(self, i, x, node=1, l=0, r=None):
        if r is None:
            r = self.n - 1
        if l == r:
            self.t[node] = x
            return
        m = (l + r) // 2
        if i <= m:
            self.update(i, x, 2 * node, l, m)
        else:
            self.update(i, x, 2 * node + 1, m + 1, r)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]`);

/* ================= 07 Heaps ================= */
C('binary-heaps', String.raw`
import java.util.ArrayList;
import java.util.List;

public class MinHeap {
    private final List<Integer> h = new ArrayList<>();

    void push(int x) {
        h.add(x);
        int i = h.size() - 1;
        while (i > 0 && h.get(i) < h.get((i - 1) / 2)) {     // sift up
            swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    int popMin() {
        int top = h.get(0);
        int last = h.remove(h.size() - 1);
        if (!h.isEmpty()) { h.set(0, last); siftDown(0); }
        return top;
    }

    int peek() { return h.get(0); }

    private void siftDown(int i) {
        while (true) {
            int l = 2 * i + 1, r = l + 1, best = i;
            if (l < h.size() && h.get(l) < h.get(best)) best = l;
            if (r < h.size() && h.get(r) < h.get(best)) best = r;
            if (best == i) return;
            swap(i, best);
            i = best;
        }
    }
    private void swap(int a, int b) { int t = h.get(a); h.set(a, h.get(b)); h.set(b, t); }
}`, String.raw`
class MinHeap:
    def __init__(self):
        self.h = []

    def push(self, x):
        h = self.h
        h.append(x)
        i = len(h) - 1
        while i > 0 and h[i] < h[(i - 1) // 2]:      # sift up
            p = (i - 1) // 2
            h[i], h[p] = h[p], h[i]
            i = p

    def pop_min(self):
        h = self.h
        top, last = h[0], h.pop()
        if h:
            h[0] = last
            self._sift_down(0)
        return top

    def _sift_down(self, i):
        h, n = self.h, len(self.h)
        while True:
            l, r, best = 2 * i + 1, 2 * i + 2, i
            if l < n and h[l] < h[best]: best = l
            if r < n and h[r] < h[best]: best = r
            if best == i:
                return
            h[i], h[best] = h[best], h[i]
            i = best

# In practice: import heapq; heapq.heappush(h, x); heapq.heappop(h)`);

C('building-a-heap', String.raw`
public class Heapify {
    static void heapify(int[] a) {
        for (int i = a.length / 2 - 1; i >= 0; i--) siftDown(a, i, a.length); // last parent first
    }

    static void siftDown(int[] a, int i, int n) {
        while (true) {
            int l = 2 * i + 1, r = l + 1, best = i;
            if (l < n && a[l] < a[best]) best = l;
            if (r < n && a[r] < a[best]) best = r;
            if (best == i) return;
            int t = a[i]; a[i] = a[best]; a[best] = t;
            i = best;
        }
    }
}`, String.raw`
def sift_down(a, i, n):
    while True:
        l, r, best = 2 * i + 1, 2 * i + 2, i
        if l < n and a[l] < a[best]: best = l
        if r < n and a[r] < a[best]: best = r
        if best == i:
            return
        a[i], a[best] = a[best], a[i]
        i = best

def heapify(a):
    for i in range(len(a) // 2 - 1, -1, -1):   # last parent first
        sift_down(a, i, len(a))

# Built in: import heapq; heapq.heapify(a)   # O(n)`);

C('priority-queues', String.raw`
import java.util.PriorityQueue;

public class Tasks {
    record Task(int priority, String name) {}

    public static void main(String[] args) {
        PriorityQueue<Task> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.priority(), b.priority()));
        pq.add(new Task(4, "feature"));
        pq.add(new Task(2, "security bug"));
        pq.add(new Task(5, "typo"));
        pq.add(new Task(1, "outage"));
        pq.add(new Task(3, "login bug"));
        System.out.println(pq.poll().name());  // outage
        System.out.println(pq.poll().name());  // security bug
        System.out.println(pq.peek().name());  // login bug
    }
}`, String.raw`
import heapq

pq = []
heapq.heappush(pq, (4, "feature"))
heapq.heappush(pq, (2, "security bug"))
heapq.heappush(pq, (5, "typo"))
heapq.heappush(pq, (1, "outage"))
heapq.heappush(pq, (3, "login bug"))

print(heapq.heappop(pq)[1])   # outage
print(heapq.heappop(pq)[1])   # security bug
print(pq[0][1])               # login bug (peek)`);

C('top-k-problems', String.raw`
import java.util.PriorityQueue;

public class TopK {
    static PriorityQueue<Integer> topK(int[] stream, int k) {
        PriorityQueue<Integer> h = new PriorityQueue<>();   // min-heap
        for (int x : stream) {
            if (h.size() < k) h.add(x);
            else if (x > h.peek()) { h.poll(); h.add(x); }   // replace weakest
        }
        return h;
    }
}`, String.raw`
import heapq

def top_k(stream, k):
    h = []                              # min-heap of size <= k
    for x in stream:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)     # pop min, push x
    return sorted(h, reverse=True)

# One-liner: heapq.nlargest(k, stream)`);

C('median-of-a-stream', String.raw`
import java.util.Collections;
import java.util.PriorityQueue;

public class MedianFinder {
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                           // min-heap

    void add(int x) {
        if (lo.isEmpty() || x <= lo.peek()) lo.add(x); else hi.add(x);
        if (lo.size() > hi.size() + 1) hi.add(lo.poll());       // rebalance
        else if (hi.size() > lo.size()) lo.add(hi.poll());
    }

    double median() {
        if (lo.size() == hi.size()) return (lo.peek() + hi.peek()) / 2.0;
        return lo.peek();
    }
}`, String.raw`
import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []   # max-heap via negated values
        self.hi = []   # min-heap

    def add(self, x):
        if not self.lo or x <= -self.lo[0]:
            heapq.heappush(self.lo, -x)
        else:
            heapq.heappush(self.hi, x)
        if len(self.lo) > len(self.hi) + 1:          # rebalance
            heapq.heappush(self.hi, -heapq.heappop(self.lo))
        elif len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) == len(self.hi):
            return (-self.lo[0] + self.hi[0]) / 2
        return -self.lo[0]`);

C('heap-sort', String.raw`
public class HeapSort {
    static void sort(int[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // build max-heap
        for (int end = n - 1; end > 0; end--) {
            int t = a[0]; a[0] = a[end]; a[end] = t;               // max to final spot
            siftDown(a, 0, end);                                  // heap shrinks
        }
    }

    static void siftDown(int[] a, int i, int n) {
        while (true) {
            int l = 2 * i + 1, r = l + 1, big = i;
            if (l < n && a[l] > a[big]) big = l;
            if (r < n && a[r] > a[big]) big = r;
            if (big == i) return;
            int t = a[i]; a[i] = a[big]; a[big] = t;
            i = big;
        }
    }
}`, String.raw`
def sift_down_max(a, i, n):
    while True:
        l, r, big = 2 * i + 1, 2 * i + 2, i
        if l < n and a[l] > a[big]: big = l
        if r < n and a[r] > a[big]: big = r
        if big == i:
            return
        a[i], a[big] = a[big], a[i]
        i = big

def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):     # build max-heap
        sift_down_max(a, i, n)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]         # max to final spot
        sift_down_max(a, 0, end)`);

/* ================= 08 Graphs ================= */
C('graph-representation', String.raw`
import java.util.*;

public class GraphRep {
    public static void main(String[] args) {
        int V = 4;
        int[][] edges = {{0, 1}, {0, 2}, {1, 2}, {1, 3}};

        // adjacency list: O(V + E) space
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }

        // adjacency matrix: O(V^2) space, O(1) edge check
        int[][] M = new int[V][V];
        for (int[] e : edges) { M[e[0]][e[1]] = 1; M[e[1]][e[0]] = 1; }

        System.out.println(adj.get(1));       // [0, 2, 3]
        System.out.println(M[1][3] == 1);     // true
    }
}`, String.raw`
from collections import defaultdict

edges = [("A", "B"), ("A", "C"), ("B", "C"), ("B", "D")]

# adjacency list: O(V + E)
adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)        # omit for a directed graph

# adjacency matrix: O(V^2)
ids = sorted(adj)
idx = {v: i for i, v in enumerate(ids)}
M = [[0] * len(ids) for _ in ids]
for u, v in edges:
    M[idx[u]][idx[v]] = M[idx[v]][idx[u]] = 1

print(adj["B"])              # ['A', 'C', 'D']`);

C('breadth-first-search', String.raw`
import java.util.*;

public class BFS {
    static int[] bfs(List<List<Integer>> adj, int s) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);
        dist[s] = 0;
        Queue<Integer> q = new ArrayDeque<>(List.of(s));
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (dist[v] == -1) {          // not visited
                    dist[v] = dist[u] + 1;
                    q.add(v);
                }
            }
        }
        return dist;
    }
}`, String.raw`
from collections import deque

def bfs(adj, s):
    dist = {s: 0}
    q = deque([s])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in dist:            # not visited
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`);

C('depth-first-search', String.raw`
import java.util.*;

public class DFS {
    static void dfs(List<List<Integer>> adj, int u, boolean[] visited, List<Integer> order) {
        visited[u] = true;
        order.add(u);
        for (int v : adj.get(u))
            if (!visited[v]) dfs(adj, v, visited, order);
        // u finished
    }

    // Iterative version avoids deep recursion
    static List<Integer> dfsIter(List<List<Integer>> adj, int s) {
        boolean[] seen = new boolean[adj.size()];
        List<Integer> order = new ArrayList<>();
        Deque<Integer> st = new ArrayDeque<>(List.of(s));
        while (!st.isEmpty()) {
            int u = st.pop();
            if (seen[u]) continue;
            seen[u] = true; order.add(u);
            List<Integer> nb = adj.get(u);
            for (int i = nb.size() - 1; i >= 0; i--) if (!seen[nb.get(i)]) st.push(nb.get(i));
        }
        return order;
    }
}`, String.raw`
def dfs(adj, u, visited=None, order=None):
    if visited is None:
        visited, order = set(), []
    visited.add(u)
    order.append(u)
    for v in adj[u]:
        if v not in visited:
            dfs(adj, v, visited, order)
    return order                     # u finished

def dfs_iter(adj, s):
    seen, order, st = set(), [], [s]
    while st:
        u = st.pop()
        if u in seen:
            continue
        seen.add(u)
        order.append(u)
        st.extend(v for v in reversed(adj[u]) if v not in seen)
    return order`);

C('connected-components', String.raw`
import java.util.*;

public class Components {
    static int[] label(List<List<Integer>> adj) {
        int n = adj.size(), c = 0;
        int[] comp = new int[n];
        Arrays.fill(comp, -1);
        for (int s = 0; s < n; s++) {
            if (comp[s] != -1) continue;
            Queue<Integer> q = new ArrayDeque<>(List.of(s));
            comp[s] = c;
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) if (comp[v] == -1) { comp[v] = c; q.add(v); }
            }
            c++;
        }
        return comp;
    }
}`, String.raw`
from collections import deque

def components(adj):
    comp, label = {}, 0
    for s in adj:
        if s in comp:
            continue
        comp[s] = label
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in comp:
                    comp[v] = label
                    q.append(v)
        label += 1
    return comp`);

C('cycle-detection', String.raw`
import java.util.*;

public class CycleDetect {
    // 0 = white (unvisited), 1 = grey (on stack), 2 = black (done)
    static boolean hasCycle(List<List<Integer>> adj) {
        int[] color = new int[adj.size()];
        for (int u = 0; u < adj.size(); u++)
            if (color[u] == 0 && dfs(adj, u, color)) return true;
        return false;
    }

    static boolean dfs(List<List<Integer>> adj, int u, int[] color) {
        color[u] = 1;
        for (int v : adj.get(u)) {
            if (color[v] == 1) return true;            // back edge
            if (color[v] == 0 && dfs(adj, v, color)) return true;
        }
        color[u] = 2;
        return false;
    }
}`, String.raw`
WHITE, GREY, BLACK = 0, 1, 2

def has_cycle(adj):                     # directed graph
    color = {u: WHITE for u in adj}

    def dfs(u):
        color[u] = GREY
        for v in adj[u]:
            if color[v] == GREY:        # back edge
                return True
            if color[v] == WHITE and dfs(v):
                return True
        color[u] = BLACK
        return False

    return any(color[u] == WHITE and dfs(u) for u in adj)`);

C('topological-sort', String.raw`
import java.util.*;

public class TopoSort {
    static List<Integer> kahn(List<List<Integer>> adj) {
        int n = adj.size();
        int[] indeg = new int[n];
        for (List<Integer> l : adj) for (int v : l) indeg[v]++;
        Queue<Integer> q = new ArrayDeque<>();
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q.add(v);
        List<Integer> out = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            out.add(u);
            for (int v : adj.get(u)) if (--indeg[v] == 0) q.add(v);
        }
        if (out.size() < n) throw new IllegalStateException("graph has a cycle");
        return out;
    }
}`, String.raw`
from collections import deque

def kahn(adj):
    indeg = {u: 0 for u in adj}
    for u in adj:
        for v in adj[u]:
            indeg[v] += 1
    q = deque(u for u in adj if indeg[u] == 0)
    out = []
    while q:
        u = q.popleft()
        out.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    if len(out) < len(adj):
        raise ValueError("graph has a cycle")
    return out`);

C('strongly-connected-components', String.raw`
import java.util.*;

public class Kosaraju {
    static List<List<Integer>> scc(List<List<Integer>> adj) {
        int n = adj.size();
        boolean[] seen = new boolean[n];
        Deque<Integer> finish = new ArrayDeque<>();
        for (int u = 0; u < n; u++) if (!seen[u]) dfs1(adj, u, seen, finish);   // pass 1

        List<List<Integer>> rev = new ArrayList<>();                          // reverse edges
        for (int i = 0; i < n; i++) rev.add(new ArrayList<>());
        for (int u = 0; u < n; u++) for (int v : adj.get(u)) rev.get(v).add(u);

        Arrays.fill(seen, false);
        List<List<Integer>> comps = new ArrayList<>();
        while (!finish.isEmpty()) {                                           // pass 2
            int u = finish.pop();
            if (seen[u]) continue;
            List<Integer> comp = new ArrayList<>();
            dfs2(rev, u, seen, comp);
            comps.add(comp);
        }
        return comps;
    }
    static void dfs1(List<List<Integer>> g, int u, boolean[] seen, Deque<Integer> fin) {
        seen[u] = true;
        for (int v : g.get(u)) if (!seen[v]) dfs1(g, v, seen, fin);
        fin.push(u);
    }
    static void dfs2(List<List<Integer>> g, int u, boolean[] seen, List<Integer> comp) {
        seen[u] = true; comp.add(u);
        for (int v : g.get(u)) if (!seen[v]) dfs2(g, v, seen, comp);
    }
}`, String.raw`
def kosaraju(adj):
    seen, finish = set(), []

    def dfs1(u):
        seen.add(u)
        for v in adj[u]:
            if v not in seen:
                dfs1(v)
        finish.append(u)

    for u in adj:                       # pass 1: finish order
        if u not in seen:
            dfs1(u)

    rev = {u: [] for u in adj}          # reverse every edge
    for u in adj:
        for v in adj[u]:
            rev[v].append(u)

    seen.clear()
    comps = []

    def dfs2(u, comp):
        seen.add(u)
        comp.append(u)
        for v in rev[u]:
            if v not in seen:
                dfs2(v, comp)

    for u in reversed(finish):          # pass 2
        if u not in seen:
            comp = []
            dfs2(u, comp)
            comps.append(comp)
    return comps`);

C('shortest-paths', String.raw`
import java.util.*;

public class Dijkstra {
    // adj.get(u) = list of {v, w}
    static long[] dijkstra(List<List<int[]>> adj, int s) {
        long[] dist = new long[adj.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[s] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(x -> x[0]));
        pq.add(new long[]{0, s});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;            // stale entry
            for (int[] e : adj.get(u)) {
                int v = e[0], w = e[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.add(new long[]{dist[v], v});
                }
            }
        }
        return dist;
    }
}`, String.raw`
import heapq

def dijkstra(adj, s):            # adj[u] = [(v, w), ...], w >= 0
    dist = {s: 0}
    pq = [(0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")):
            continue                     # stale entry
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist`);

C('bellman-ford', String.raw`
import java.util.Arrays;

public class BellmanFord {
    // edges: {u, v, w}; returns null if a negative cycle is reachable
    static long[] run(int V, int[][] edges, int s) {
        final long INF = Long.MAX_VALUE / 4;
        long[] dist = new long[V];
        Arrays.fill(dist, INF);
        dist[s] = 0;
        for (int round = 1; round < V; round++) {
            boolean changed = false;
            for (int[] e : edges)
                if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) {
                    dist[e[1]] = dist[e[0]] + e[2];
                    changed = true;
                }
            if (!changed) break;                       // early stop
        }
        for (int[] e : edges)                          // one more pass
            if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) return null;
        return dist;
    }
}`, String.raw`
def bellman_ford(nodes, edges, s):      # edges: [(u, v, w)]
    INF = float("inf")
    dist = {v: INF for v in nodes}
    dist[s] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break                       # early stop
    for u, v, w in edges:               # one more pass
        if dist[u] + w < dist[v]:
            raise ValueError("negative cycle")
    return dist`);

C('floyd-warshall', String.raw`
public class FloydWarshall {
    static final long INF = Long.MAX_VALUE / 4;

    // D[i][j] = weight (INF if no edge, 0 on diagonal); modified in place
    static void run(long[][] D) {
        int n = D.length;
        for (int k = 0; k < n; k++)               // allow k as a stopover
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
        // D[i][i] < 0 for some i means a negative cycle
    }
}`, String.raw`
def floyd_warshall(D):          # D: n x n, inf if no edge, 0 on diagonal
    n = len(D)
    for k in range(n):          # allow k as a stopover
        for i in range(n):
            for j in range(n):
                if D[i][k] + D[k][j] < D[i][j]:
                    D[i][j] = D[i][k] + D[k][j]
    return D`);

C('union-find', String.raw`
public class UnionFind {
    private final int[] parent, size;

    UnionFind(int n) {
        parent = new int[n]; size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }

    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);   // path compression
        return parent[x];
    }

    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;                                    // smaller under larger
        size[ra] += size[rb];
        return true;
    }
}`, String.raw`
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])   # path compression
        return self.parent[x]

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra                             # smaller under larger
        self.size[ra] += self.size[rb]
        return True`);

C('minimum-spanning-trees', String.raw`
import java.util.*;

public class Kruskal {
    // edges: {u, v, w}; uses the UnionFind class from the Union-Find lesson
    static List<int[]> mst(int V, int[][] edges) {
        Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
        UnionFind uf = new UnionFind(V);
        List<int[]> tree = new ArrayList<>();
        for (int[] e : edges) {
            if (uf.union(e[0], e[1])) tree.add(e);   // different trees: take it
            if (tree.size() == V - 1) break;
        }
        return tree;
    }
}`, String.raw`
def kruskal(n, edges):                  # edges: [(u, v, w)]
    uf = UnionFind(n)                   # from the Union-Find lesson
    tree, total = [], 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if uf.union(u, v):              # different trees: take it
            tree.append((u, v, w))
            total += w
            if len(tree) == n - 1:
                break
    return tree, total`);

C('prims-algorithm', String.raw`
import java.util.*;

public class Prim {
    // adj.get(u) = list of {v, w}
    static long prim(List<List<int[]>> adj) {
        int n = adj.size();
        boolean[] inTree = new boolean[n];
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(x -> x[0]));
        pq.add(new int[]{0, 0});                 // {weight, vertex}
        long total = 0; int count = 0;
        while (!pq.isEmpty() && count < n) {
            int[] top = pq.poll();
            int u = top[1];
            if (inTree[u]) continue;
            inTree[u] = true; total += top[0]; count++;
            for (int[] e : adj.get(u)) if (!inTree[e[0]]) pq.add(new int[]{e[1], e[0]});
        }
        return total;
    }
}`, String.raw`
import heapq

def prim(adj, start):                  # adj[u] = [(v, w), ...]
    in_tree, total = set(), 0
    pq = [(0, start)]
    while pq and len(in_tree) < len(adj):
        w, u = heapq.heappop(pq)
        if u in in_tree:
            continue
        in_tree.add(u)
        total += w
        for v, wv in adj[u]:
            if v not in in_tree:
                heapq.heappush(pq, (wv, v))
    return total`);
