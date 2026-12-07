/* Java + Python implementations, chapters 9–14 */
window.CODE = window.CODE || {};
window.C = window.C || function (slug, java, python) { window.CODE[slug] = { java: java.trim(), python: python.trim() }; };

/* ================= 09 Sorting & Searching ================= */
C('binary-search', String.raw`
public class BinarySearch {
    static int search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;      // avoids int overflow
            if (a[mid] == x) return mid;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}`, String.raw`
def binary_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# Library: import bisect; bisect.bisect_left(a, x)`);

C('binary-search-on-the-answer', String.raw`
public class ShipCapacity {
    static boolean feasible(int[] w, int days, int cap) {
        int used = 1, cur = 0;
        for (int x : w) {
            if (cur + x > cap) { used++; cur = 0; }
            cur += x;
        }
        return used <= days;
    }

    static int minCapacity(int[] w, int days) {
        int lo = 0, hi = 0;
        for (int x : w) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (feasible(w, days, mid)) hi = mid;   // works, try smaller
            else lo = mid + 1;                      // too small
        }
        return lo;
    }
}`, String.raw`
def feasible(w, days, cap):
    used, cur = 1, 0
    for x in w:
        if cur + x > cap:
            used += 1
            cur = 0
        cur += x
    return used <= days

def min_capacity(w, days):
    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(w, days, mid):
            hi = mid            # works, try smaller
        else:
            lo = mid + 1        # too small
    return lo`);

C('simple-sorts', String.raw`
public class SimpleSorts {
    static void bubble(int[] a) {
        for (int pass = 0; pass < a.length - 1; pass++)
            for (int j = 0; j < a.length - 1 - pass; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    }

    static void selection(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int m = i;
            for (int j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
            int t = a[i]; a[i] = a[m]; a[m] = t;
        }
    }

    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int x = a[i], j = i - 1;
            while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // shift right
            a[j + 1] = x;
        }
    }
}`, String.raw`
def bubble(a):
    for p in range(len(a) - 1):
        for j in range(len(a) - 1 - p):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]

def selection(a):
    for i in range(len(a) - 1):
        m = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[m] = a[m], a[i]

def insertion(a):
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]           # shift right
            j -= 1
        a[j + 1] = x`);

C('merge-sort', String.raw`
public class MergeSort {
    static void sort(int[] a) { sort(a, new int[a.length], 0, a.length - 1); }

    static void sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        sort(a, tmp, lo, mid);
        sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++]; // <= keeps it stable
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
    }
}`, String.raw`
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:        # <= keeps it stable
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out`);

C('quick-sort', String.raw`
public class QuickSort {
    static void sort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        sort(a, lo, p - 1);
        sort(a, p + 1, hi);
    }

    static int partition(int[] a, int lo, int hi) {     // Lomuto
        int pivot = a[hi], i = lo;
        for (int j = lo; j < hi; j++)
            if (a[j] < pivot) { swap(a, i, j); i++; }
        swap(a, i, hi);
        return i;
    }

    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}`, String.raw`
def partition(a, lo, hi):          # Lomuto
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo < hi:
        p = partition(a, lo, hi)
        quick_sort(a, lo, p - 1)
        quick_sort(a, p + 1, hi)`);

C('quickselect', String.raw`
public class QuickSelect {
    // k is 0-based: k = 0 gives the minimum
    static int select(int[] a, int k) {
        int lo = 0, hi = a.length - 1;
        while (true) {
            int p = QuickSort.partition(a, lo, hi);   // from Quick Sort
            if (p == k) return a[p];
            if (k < p) hi = p - 1;                    // one side only
            else lo = p + 1;
        }
    }
}`, String.raw`
def quickselect(a, k):          # k is 0-based
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)    # from Quick Sort
        if p == k:
            return a[p]
        if k < p:
            hi = p - 1              # one side only
        else:
            lo = p + 1`);

C('counting-radix-sort', String.raw`
import java.util.Arrays;

public class CountingRadix {
    static int[] countingSort(int[] a, int maxValue) {
        int[] count = new int[maxValue + 1];
        for (int v : a) count[v]++;
        int[] out = new int[a.length];
        int k = 0;
        for (int v = 0; v <= maxValue; v++) while (count[v]-- > 0) out[k++] = v;
        return out;
    }

    static void radixSort(int[] a) {                   // non-negative ints
        int max = Arrays.stream(a).max().orElse(0);
        for (int exp = 1; max / exp > 0; exp *= 10) {
            int[] count = new int[10], out = new int[a.length];
            for (int v : a) count[(v / exp) % 10]++;
            for (int d = 1; d < 10; d++) count[d] += count[d - 1];      // positions
            for (int i = a.length - 1; i >= 0; i--)                     // right to left: stable
                out[--count[(a[i] / exp) % 10]] = a[i];
            System.arraycopy(out, 0, a, 0, a.length);
        }
    }
}`, String.raw`
def counting_sort(a, max_value):
    count = [0] * (max_value + 1)
    for v in a:
        count[v] += 1
    out = []
    for v, c in enumerate(count):
        out.extend([v] * c)
    return out

def radix_sort(a):                       # non-negative ints
    exp = 1
    while a and max(a) // exp > 0:
        buckets = [[] for _ in range(10)]
        for v in a:                      # appending keeps it stable
            buckets[(v // exp) % 10].append(v)
        a = [v for b in buckets for v in b]
        exp *= 10
    return a`);

C('stability-sorting-limit', String.raw`
import java.util.*;

public class Stability {
    record Card(int rank, String suit) {}

    public static void main(String[] args) {
        List<Card> cards = new ArrayList<>(List.of(
            new Card(3, "spades"), new Card(1, "diamonds"),
            new Card(3, "hearts"), new Card(2, "clubs")));
        // List.sort / Collections.sort on objects is a stable merge sort (TimSort)
        cards.sort(Comparator.comparingInt(Card::rank));
        System.out.println(cards);   // 3 spades stays before 3 hearts

        // Lower bound: comparisons >= log2(n!) ~ n log2 n
        int n = 10; double lg = 0;
        for (int i = 2; i <= n; i++) lg += Math.log(i) / Math.log(2);
        System.out.println(Math.ceil(lg));   // 22
    }
}`, String.raw`
import math

cards = [(3, "spades"), (1, "diamonds"), (3, "hearts"), (2, "clubs")]
# sorted() / list.sort() are stable (Timsort)
print(sorted(cards, key=lambda c: c[0]))
# [(1,'diamonds'), (2,'clubs'), (3,'spades'), (3,'hearts')]

# Multi-key sort via stability: sort by secondary key first, then primary
people = [("Ana", "Pune"), ("Raj", "Delhi"), ("Bo", "Pune")]
people.sort(key=lambda p: p[0])    # by name
people.sort(key=lambda p: p[1])    # by city, names stay alphabetical

# Lower bound for comparison sorts: log2(n!)
print(math.ceil(math.log2(math.factorial(10))))   # 22`);

/* ================= 10 Greedy ================= */
C('interval-scheduling', String.raw`
import java.util.*;

public class IntervalScheduling {
    static List<int[]> maxMeetings(int[][] iv) {
        Arrays.sort(iv, Comparator.comparingInt(x -> x[1]));   // by end time
        List<int[]> chosen = new ArrayList<>();
        int lastEnd = Integer.MIN_VALUE;
        for (int[] m : iv) {
            if (m[0] >= lastEnd) { chosen.add(m); lastEnd = m[1]; }
        }
        return chosen;
    }
}`, String.raw`
def max_meetings(iv):
    chosen, last_end = [], float("-inf")
    for s, e in sorted(iv, key=lambda x: x[1]):   # by end time
        if s >= last_end:
            chosen.append((s, e))
            last_end = e
    return chosen`);

C('huffman-coding', String.raw`
import java.util.*;

public class Huffman {
    static class Node {
        int freq; char sym; Node left, right;
        Node(int f, char s) { freq = f; sym = s; }
        Node(Node l, Node r) { freq = l.freq + r.freq; left = l; right = r; }
    }

    static Map<Character, String> codes(Map<Character, Integer> freq) {
        PriorityQueue<Node> pq = new PriorityQueue<>(Comparator.comparingInt(n -> n.freq));
        freq.forEach((c, f) -> pq.add(new Node(f, c)));
        while (pq.size() > 1) pq.add(new Node(pq.poll(), pq.poll()));   // merge two rarest
        Map<Character, String> out = new HashMap<>();
        walk(pq.poll(), "", out);
        return out;
    }

    static void walk(Node n, String path, Map<Character, String> out) {
        if (n.left == null) { out.put(n.sym, path.isEmpty() ? "0" : path); return; }
        walk(n.left, path + "0", out);
        walk(n.right, path + "1", out);
    }
}`, String.raw`
import heapq
from itertools import count

def huffman(freq):                       # {'a': 5, 'b': 9, ...}
    tick = count()                       # tie-breaker for equal weights
    pq = [(f, next(tick), sym) for sym, f in freq.items()]
    heapq.heapify(pq)
    while len(pq) > 1:                   # merge the two rarest
        f1, _, a = heapq.heappop(pq)
        f2, _, b = heapq.heappop(pq)
        heapq.heappush(pq, (f1 + f2, next(tick), (a, b)))
    codes = {}

    def walk(node, path):
        if isinstance(node, str):
            codes[node] = path or "0"
            return
        walk(node[0], path + "0")
        walk(node[1], path + "1")

    walk(pq[0][2], "")
    return codes`);

C('when-greedy-fails', String.raw`
public class GreedyFails {
    static int greedyCoins(int amount, int[] coinsDesc) {
        int used = 0;
        for (int c : coinsDesc)
            while (amount >= c) { amount -= c; used++; }   // largest coin that fits
        return amount == 0 ? used : -1;
    }

    public static void main(String[] args) {
        System.out.println(greedyCoins(6, new int[]{4, 3, 1}));   // 3  (4+1+1)
        // optimal is 2 (3+3): see Coin Change in the DP chapter
    }
}`, String.raw`
def greedy_coins(amount, coins):
    used = 0
    for c in sorted(coins, reverse=True):
        while amount >= c:           # largest coin that fits
            amount -= c
            used += 1
    return used if amount == 0 else -1

print(greedy_coins(6, [1, 3, 4]))    # 3 (4+1+1), but 3+3 needs only 2`);

/* ================= 11 Backtracking ================= */
C('subsets', String.raw`
import java.util.*;

public class Subsets {
    static List<List<Integer>> subsets(int[] a) {
        List<List<Integer>> out = new ArrayList<>();
        rec(a, 0, new ArrayList<>(), out);
        return out;
    }

    static void rec(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
        if (i == a.length) { out.add(new ArrayList<>(cur)); return; }
        rec(a, i + 1, cur, out);                 // exclude a[i]
        cur.add(a[i]);
        rec(a, i + 1, cur, out);                 // include a[i]
        cur.remove(cur.size() - 1);              // undo
    }
}`, String.raw`
def subsets(a):
    out, cur = [], []

    def rec(i):
        if i == len(a):
            out.append(cur.copy())
            return
        rec(i + 1)              # exclude a[i]
        cur.append(a[i])
        rec(i + 1)              # include a[i]
        cur.pop()               # undo

    rec(0)
    return out`);

C('permutations', String.raw`
import java.util.*;

public class Permutations {
    static List<List<Integer>> permute(int[] a) {
        List<List<Integer>> out = new ArrayList<>();
        rec(a, new boolean[a.length], new ArrayList<>(), out);
        return out;
    }

    static void rec(int[] a, boolean[] used, List<Integer> cur, List<List<Integer>> out) {
        if (cur.size() == a.length) { out.add(new ArrayList<>(cur)); return; }
        for (int i = 0; i < a.length; i++) {
            if (used[i]) continue;
            used[i] = true; cur.add(a[i]);
            rec(a, used, cur, out);
            cur.remove(cur.size() - 1); used[i] = false;   // backtrack
        }
    }
}`, String.raw`
def permutations(a):
    out, cur, used = [], [], [False] * len(a)

    def rec():
        if len(cur) == len(a):
            out.append(cur.copy())
            return
        for i, x in enumerate(a):
            if not used[i]:
                used[i] = True
                cur.append(x)
                rec()
                cur.pop()               # backtrack
                used[i] = False

    rec()
    return out`);

C('n-queens', String.raw`
import java.util.*;

public class NQueens {
    static int[] q;                 // q[row] = column
    static int n;

    static boolean safe(int row, int col) {
        for (int r = 0; r < row; r++)
            if (q[r] == col || Math.abs(q[r] - col) == row - r) return false;
        return true;
    }

    static boolean place(int row) {
        if (row == n) return true;                  // solution
        for (int col = 0; col < n; col++) {
            if (!safe(row, col)) continue;
            q[row] = col;
            if (place(row + 1)) return true;
            // backtrack: next column overwrites q[row]
        }
        return false;
    }

    public static void main(String[] args) {
        n = 4; q = new int[n];
        if (place(0)) System.out.println(Arrays.toString(q));   // [1, 3, 0, 2]
    }
}`, String.raw`
def n_queens(n):
    q = []                       # q[row] = column

    def safe(row, col):
        return all(c != col and abs(c - col) != row - r for r, c in enumerate(q))

    def place(row):
        if row == n:
            return True          # solution
        for col in range(n):
            if safe(row, col):
                q.append(col)
                if place(row + 1):
                    return True
                q.pop()          # backtrack
        return False

    return q if place(0) else None

print(n_queens(4))               # [1, 3, 0, 2]`);

C('solving-a-maze', String.raw`
import java.util.*;

public class Maze {
    static final int[][] DIRS = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};   // down, right, up, left

    static boolean solve(char[][] m, int r, int c, boolean[][] seen, Deque<int[]> path) {
        if (r < 0 || c < 0 || r >= m.length || c >= m[0].length) return false;
        if (m[r][c] == '#' || seen[r][c]) return false;
        seen[r][c] = true;
        path.addLast(new int[]{r, c});
        if (m[r][c] == 'E') return true;
        for (int[] d : DIRS)
            if (solve(m, r + d[0], c + d[1], seen, path)) return true;
        path.removeLast();                                            // dead end
        return false;
    }
}`, String.raw`
def solve_maze(m, r=0, c=0, seen=None, path=None):
    if seen is None:
        seen, path = set(), []
    if not (0 <= r < len(m) and 0 <= c < len(m[0])):
        return None
    if m[r][c] == "#" or (r, c) in seen:
        return None
    seen.add((r, c))
    path.append((r, c))
    if m[r][c] == "E":
        return path
    for dr, dc in ((1, 0), (0, 1), (-1, 0), (0, -1)):   # down, right, up, left
        if solve_maze(m, r + dr, c + dc, seen, path):
            return path
    path.pop()                                          # dead end
    return None`);

/* ================= 12 Dynamic Programming ================= */
C('memoization', String.raw`
import java.util.HashMap;
import java.util.Map;

public class Memo {
    static final Map<Integer, Long> memo = new HashMap<>();

    static long fib(int n) {
        if (n <= 1) return n;
        Long hit = memo.get(n);
        if (hit != null) return hit;            // cache hit
        long v = fib(n - 1) + fib(n - 2);
        memo.put(n, v);
        return v;
    }
}`, String.raw`
from functools import lru_cache

memo = {}
def fib(n):
    if n <= 1:
        return n
    if n in memo:
        return memo[n]          # cache hit
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]

@lru_cache(maxsize=None)        # the same thing, built in
def fib2(n):
    return n if n <= 1 else fib2(n - 1) + fib2(n - 2)`);

C('tabulation', String.raw`
public class Stairs {
    static long ways(int n) {
        long[] dp = new long[Math.max(2, n + 1)];
        dp[0] = 1; dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    static long waysO1(int n) {          // only the last two values are needed
        long a = 1, b = 1;
        for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }
        return b;
    }
}`, String.raw`
def ways(n):
    dp = [1, 1] + [0] * max(0, n - 1)
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def ways_o1(n):              # only the last two values are needed
    a = b = 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`);

C('grid-paths', String.raw`
public class GridPaths {
    static long count(boolean[][] blocked) {
        int R = blocked.length, C = blocked[0].length;
        long[][] dp = new long[R][C];
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++) {
                if (blocked[i][j]) { dp[i][j] = 0; continue; }
                if (i == 0 && j == 0) { dp[i][j] = 1; continue; }
                dp[i][j] = (i > 0 ? dp[i - 1][j] : 0) + (j > 0 ? dp[i][j - 1] : 0);
            }
        return dp[R - 1][C - 1];
    }
}`, String.raw`
def count_paths(blocked):            # blocked[i][j] is True for walls
    R, C = len(blocked), len(blocked[0])
    dp = [[0] * C for _ in range(R)]
    for i in range(R):
        for j in range(C):
            if blocked[i][j]:
                continue
            if i == 0 and j == 0:
                dp[i][j] = 1
            else:
                dp[i][j] = (dp[i - 1][j] if i else 0) + (dp[i][j - 1] if j else 0)
    return dp[R - 1][C - 1]`);

C('knapsack', String.raw`
public class Knapsack {
    static int best(int[] wt, int[] val, int W) {
        int n = wt.length;
        int[][] dp = new int[n + 1][W + 1];
        for (int i = 1; i <= n; i++)
            for (int w = 0; w <= W; w++) {
                dp[i][w] = dp[i - 1][w];                                       // skip
                if (wt[i - 1] <= w)
                    dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); // take
            }
        return dp[n][W];
    }
}`, String.raw`
def knapsack(wt, val, W):
    n = len(wt)
    dp = [[0] * (W + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(W + 1):
            dp[i][w] = dp[i - 1][w]                          # skip
            if wt[i - 1] <= w:
                dp[i][w] = max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1])  # take
    return dp[n][W]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))   # 9`);

C('coin-change', String.raw`
import java.util.Arrays;

public class CoinChange {
    static int minCoins(int[] coins, int amount) {
        int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++)
            for (int c : coins)
                if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
        return dp[amount] >= INF ? -1 : dp[amount];
    }
}`, String.raw`
def min_coins(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x:
                dp[x] = min(dp[x], dp[x - c] + 1)
    return dp[amount] if dp[amount] != INF else -1

print(min_coins([1, 3, 4], 6))   # 2`);

C('longest-increasing-subsequence', String.raw`
import java.util.Arrays;

public class LIS {
    static int lisQuadratic(int[] a) {               // O(n^2)
        int[] dp = new int[a.length];
        int best = 0;
        for (int i = 0; i < a.length; i++) {
            dp[i] = 1;
            for (int j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
            best = Math.max(best, dp[i]);
        }
        return best;
    }

    static int lisFast(int[] a) {                    // O(n log n), patience sorting
        int[] tails = new int[a.length];
        int len = 0;
        for (int x : a) {
            int i = Arrays.binarySearch(tails, 0, len, x);
            if (i < 0) i = -(i + 1);
            tails[i] = x;
            if (i == len) len++;
        }
        return len;
    }
}`, String.raw`
from bisect import bisect_left

def lis_quadratic(a):                # O(n^2)
    dp = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)

def lis_fast(a):                     # O(n log n)
    tails = []
    for x in a:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`);

C('sequences', String.raw`
public class LCS {
    static String lcs(String A, String B) {
        int n = A.length(), m = B.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = A.charAt(i - 1) == B.charAt(j - 1)
                        ? dp[i - 1][j - 1] + 1
                        : Math.max(dp[i - 1][j], dp[i][j - 1]);
        StringBuilder sb = new StringBuilder();              // trace back
        for (int i = n, j = m; i > 0 && j > 0; ) {
            if (A.charAt(i - 1) == B.charAt(j - 1)) { sb.append(A.charAt(i - 1)); i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
            else j--;
        }
        return sb.reverse().toString();
    }
}`, String.raw`
def lcs(A, B):
    n, m = len(A), len(B)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if A[i - 1] == B[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    out, i, j = [], n, m                 # trace back
    while i and j:
        if A[i - 1] == B[j - 1]:
            out.append(A[i - 1]); i -= 1; j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(out))`);

C('edit-distance', String.raw`
public class EditDistance {
    static int distance(String A, String B) {
        int n = A.length(), m = B.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 0; i <= n; i++) dp[i][0] = i;
        for (int j = 0; j <= m; j++) dp[0][j] = j;
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = A.charAt(i - 1) == B.charAt(j - 1)
                        ? dp[i - 1][j - 1]
                        : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
        return dp[n][m];
    }
}`, String.raw`
def edit_distance(A, B):
    n, m = len(A), len(B)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = i
    for j in range(m + 1):
        dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if A[i - 1] == B[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j],      # delete
                                   dp[i][j - 1],      # insert
                                   dp[i - 1][j - 1])  # replace
    return dp[n][m]

print(edit_distance("kitten", "sitting"))   # 3`);

/* ================= 13 Bit Manipulation ================= */
C('bits-masks', String.raw`
public class Bits {
    public static void main(String[] args) {
        int a = 13, b = 11;                     // 1101, 1011
        System.out.println(a & b);              // 9   (1001)
        System.out.println(a | b);              // 15  (1111)
        System.out.println(a ^ b);              // 6   (0110)
        System.out.println(a << 2);             // 52
        System.out.println(Integer.toBinaryString(a));

        int k = 4;
        int set = a | (1 << k);                 // set bit k     -> 29
        int clr = a & ~(1 << 2);                // clear bit 2   -> 9
        int tog = a ^ (1 << 1);                 // toggle bit 1  -> 15
        int bit = (a >> 3) & 1;                 // read bit 3    -> 1
        System.out.println(set + " " + clr + " " + tog + " " + bit);
    }
}`, String.raw`
a, b = 13, 11            # 0b1101, 0b1011
print(a & b)             # 9
print(a | b)             # 15
print(a ^ b)             # 6
print(a << 2)            # 52
print(bin(a))            # '0b1101'

k = 4
print(a | (1 << k))      # set bit 4    -> 29
print(a & ~(1 << 2))     # clear bit 2  -> 9
print(a ^ (1 << 1))      # toggle bit 1 -> 15
print((a >> 3) & 1)      # read bit 3   -> 1`);

C('bit-tricks', String.raw`
public class BitTricks {
    static int dropLowest(int x) { return x & (x - 1); }
    static boolean isPowerOfTwo(int x) { return x > 0 && (x & (x - 1)) == 0; }

    static int popcount(int x) {
        int c = 0;
        while (x != 0) { x &= x - 1; c++; }   // one iteration per set bit
        return c;                              // or Integer.bitCount(x)
    }

    static int lowestBit(int x) { return x & -x; }

    static int singleNumber(int[] a) {         // every other value appears twice
        int acc = 0;
        for (int v : a) acc ^= v;
        return acc;
    }
}`, String.raw`
def drop_lowest(x):
    return x & (x - 1)

def is_power_of_two(x):
    return x > 0 and x & (x - 1) == 0

def popcount(x):
    c = 0
    while x:
        x &= x - 1           # one iteration per set bit
        c += 1
    return c                 # or bin(x).count("1"), or x.bit_count() (3.10+)

def lowest_bit(x):
    return x & -x

def single_number(a):        # every other value appears twice
    acc = 0
    for v in a:
        acc ^= v
    return acc`);

C('bitsets', String.raw`
import java.util.*;

public class Bitsets {
    public static void main(String[] args) {
        char[] U = {'a', 'b', 'c', 'd'};
        int A = 0b1011, B = 0b0110;          // {a,b,d}, {b,c}
        int union = A | B, inter = A & B;
        boolean hasC = ((A >> 2) & 1) == 1;

        for (int mask = 0; mask < (1 << U.length); mask++) {   // all 16 subsets
            StringBuilder sb = new StringBuilder("{");
            for (int i = 0; i < U.length; i++) if ((mask >> i & 1) == 1) sb.append(U[i]);
            System.out.println(mask + " " + sb.append("}"));
        }

        BitSet big = new BitSet(1000);       // arbitrarily large bitsets
        big.set(3); big.set(999);
        System.out.println(big.cardinality()); // 2
    }
}`, String.raw`
U = ["a", "b", "c", "d"]

def as_set(mask):
    return {U[i] for i in range(len(U)) if mask >> i & 1}

A, B = 0b1011, 0b0110        # {a,b,d}, {b,c}
print(as_set(A | B))         # union
print(as_set(A & B))         # intersection
print(bool(A >> 2 & 1))      # is c in A? False

for mask in range(1 << len(U)):       # all 16 subsets
    print(mask, sorted(as_set(mask)))

# Python ints are arbitrary size, so one int can hold a huge bitset`);

/* ================= 14 Hard Problems ================= */
C('p-vs-np', String.raw`
import java.util.*;

public class SubsetSum {
    // Verify a certificate: polynomial time
    static boolean verify(int[] nums, int target, List<Integer> chosenIdx) {
        int s = 0;
        for (int i : chosenIdx) { if (i < 0 || i >= nums.length) return false; s += nums[i]; }
        return s == target;
    }

    // Solve: try all 2^n subsets (exponential)
    static List<Integer> solve(int[] nums, int target) {
        int n = nums.length;
        for (int mask = 0; mask < (1 << n); mask++) {
            int s = 0; List<Integer> idx = new ArrayList<>();
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) { s += nums[i]; idx.add(i); }
            if (s == target) return idx;
        }
        return null;
    }
}`, String.raw`
from itertools import combinations

def verify(nums, target, chosen_idx):      # polynomial time
    return all(0 <= i < len(nums) for i in chosen_idx) and \
        sum(nums[i] for i in chosen_idx) == target

def solve(nums, target):                   # tries up to 2^n subsets
    for r in range(len(nums) + 1):
        for idx in combinations(range(len(nums)), r):
            if sum(nums[i] for i in idx) == target:
                return list(idx)
    return None

nums = [3, 34, 4, 12, 5, 2]
print(solve(nums, 9))                      # [2, 4]  (4 + 5)
print(verify(nums, 9, [2, 4]))             # True: 4 + 5`);
