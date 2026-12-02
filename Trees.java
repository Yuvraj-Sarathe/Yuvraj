import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Node {
    int data;
    Node left;
    Node right;

    Node(int data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

class BST {
    private Node root;

    BST() {
        root = null;
    }

    private Node insertHelper(Node node, int val) {
        if (node == null) {
            return new Node(val);
        }

        if (val < node.data) {
            node.left = insertHelper(node.left, val);
        } else if (val > node.data) {
            node.right = insertHelper(node.right, val);
        }

        return node;
    }

    private Node searchHelper(Node node, int target) {
        if (node == null || node.data == target) {
            return node;
        }
        if (target < node.data) {
            return searchHelper(node.left, target);
        }
        return searchHelper(node.right, target);
    }

    private Node delHelper(Node node, int target) {
        if (node == null) return node;
    
        if (target < node.data) {
            node.left = delHelper(node.left, target);   
        } else if (target > node.data) {
            node.right = delHelper(node.right, target); 
        } else {
            if (node.left == null) {
                return node.right;
            } else if (node.right == null) {
                return node.left;
            }
    
            node.data = findMin(node.right);
            node.right = delHelper(node.right, node.data);
        }
        return node;
    }
    
    private int findMin(Node node) {
        while (node.left != null) {
            node = node.left;
        }
        return node.data;
    }
    
    boolean searchHelp(int target) {
        return searchHelper(root, target) != null;
    }

    void search(int target){
        if(searchHelp(target)) System.out.println(target+ " found!");
        else System.out.println(target+ " not found!");
    }
    
    void insert(int val) {
        root = insertHelper(root, val);
    }

    void printTree() {
        int maxLevel = maxDepth(root);
        printNodeInternal(Collections.singletonList(root), 1, maxLevel);
    }

    void delete(int target){
        root = delHelper(root, target);
    }

    private void printNodeInternal(List<Node> nodes, int level, int maxLevel) {
        if (nodes.isEmpty() || isAllElementsNull(nodes)) return;

        int floor = maxLevel - level;
        int endgeLines = (int) Math.pow(2, (Math.max(floor - 1, 0)));
        int firstSpaces = (int) Math.pow(2, (floor)) - 1;
        int betweenSpaces = (int) Math.pow(2, (floor + 1)) - 1;

        printWhitespaces(firstSpaces);

        List<Node> newNodes = new ArrayList<>();
        for (Node node : nodes) {
            if (node != null) {
                System.out.print(node.data);
                newNodes.add(node.left);
                newNodes.add(node.right);
            } else {
                newNodes.add(null);
                newNodes.add(null);
                System.out.print(" ");
            }
            printWhitespaces(betweenSpaces);
        }
        System.out.println();

        for (int i = 1; i <= endgeLines; i++) {
            for (Node node : nodes) {
                printWhitespaces(firstSpaces - i);
                if (node == null) {
                    printWhitespaces(endgeLines + endgeLines + i + 1);
                    continue;
                }
                System.out.print(node.left != null ? "/" : " ");
                printWhitespaces(i + i - 1);
                System.out.print(node.right != null ? "\\" : " ");
                printWhitespaces(endgeLines + endgeLines - i);
            }
            System.out.println();
        }

        printNodeInternal(newNodes, level + 1, maxLevel);
    }

    private void printWhitespaces(int count) {
        for (int i = 0; i < count; i++) {
            System.out.print(" ");
        }
    }

    private int maxDepth(Node node) {
        if (node == null) return 0;
        return Math.max(maxDepth(node.left), maxDepth(node.right)) + 1;
    }

    private boolean isAllElementsNull(List<Node> list) {
        for (Object object : list) {
            if (object != null) return false;
        }
        return true;
    }
}

void main() {
    BST tree = new BST();

    tree.insert(20);
    tree.insert(40);
    tree.insert(30);
    tree.insert(5);
    tree.insert(10);
    tree.insert(35);
    tree.search(55);
    tree.delete(20);
    
    tree.printTree();
}
