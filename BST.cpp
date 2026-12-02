#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>

using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;

    Node(int data) : data(data), left(nullptr), right(nullptr) {}
};

class BST {
private:
    Node* root;

    Node* insertHelper(Node* node, int val) {
        if (node == nullptr) {
            return new Node(val);
        }
        if (val < node->data) {
            node->left = insertHelper(node->left, val);
        } else if (val > node->data) {
            node->right = insertHelper(node->right, val);
        }
        return node;
    }

    Node* searchHelper(Node* node, int target) {
        if (node == nullptr || node->data == target) {
            return node;
        }
        if (target < node->data) {
            return searchHelper(node->left, target);
        }
        return searchHelper(node->right, target);
    }

    Node* delHelper(Node* node, int target) {
        if (node == nullptr) return node;

        if (target < node->data) {
            node->left = delHelper(node->left, target);
        } else if (target > node->data) {
            node->right = delHelper(node->right, target);
        } else {
            if (node->left == nullptr) {
                Node* temp = node->right;
                delete node;
                return temp;
            } else if (node->right == nullptr) {
                Node* temp = node->left;
                delete node;
                return temp;
            }
            node->data = findMin(node->right);
            node->right = delHelper(node->right, node->data);
        }
        return node;
    }

    int findMin(Node* node) {
        while (node->left != nullptr) {
            node = node->left;
        }
        return node->data;
    }

    void printNodeInternal(const vector<Node*>& nodes, int level, int maxLevel) {
        if (nodes.empty() || isAllElementsNull(nodes)) return;

        int floor = maxLevel - level;
        int edgeLines = static_cast<int>(pow(2, max(floor - 1, 0)));
        int firstSpaces = static_cast<int>(pow(2, floor)) - 1;
        int betweenSpaces = static_cast<int>(pow(2, floor + 1)) - 1;

        printWhitespaces(firstSpaces);

        vector<Node*> newNodes;
        for (Node* node : nodes) {
            if (node != nullptr) {
                cout << node->data;
                newNodes.push_back(node->left);
                newNodes.push_back(node->right);
            } else {
                newNodes.push_back(nullptr);
                newNodes.push_back(nullptr);
                cout << " ";
            }
            printWhitespaces(betweenSpaces);
        }
        cout << "\n";

        for (int i = 1; i <= edgeLines; i++) {
            for (Node* node : nodes) {
                printWhitespaces(firstSpaces - i);
                if (node == nullptr) {
                    printWhitespaces(edgeLines + edgeLines + i + 1);
                    continue;
                }
                cout << (node->left != nullptr ? "/" : " ");
                printWhitespaces(i + i - 1);
                cout << (node->right != nullptr ? "\\" : " ");
                printWhitespaces(edgeLines + edgeLines - i);
            }
            cout << "\n";
        }

        printNodeInternal(newNodes, level + 1, maxLevel);
    }

    void printWhitespaces(int count) {
        for (int i = 0; i < count; i++) {
            cout << " ";
        }
    }

    int maxDepth(Node* node) {
        if (node == nullptr) return 0;
        return max(maxDepth(node->left), maxDepth(node->right)) + 1;
    }

    bool isAllElementsNull(const vector<Node*>& list) {
        for (Node* object : list) {
            if (object != nullptr) return false;
        }
        return true;
    }

    void destroyTree(Node* node) {
        if (node == nullptr) return;
        destroyTree(node->left);
        destroyTree(node->right);
        delete node;
    }

public:
    BST() : root(nullptr) {}

    ~BST() {
        destroyTree(root);
    }

    bool searchHelp(int target) {
        return searchHelper(root, target) != nullptr;
    }

    void search(int target) {
        if (searchHelp(target))
            cout << target << " found!\n";
        else
            cout << target << " not found!\n";
    }

    void insert(int val) {
        root = insertHelper(root, val);
    }

    void printTree() {
        int maxLevel = maxDepth(root);
        printNodeInternal({root}, 1, maxLevel);
    }

    void deleteNode(int target) { // 'delete' is a reserved keyword in C++
        root = delHelper(root, target);
    }
};

int main() {
    BST tree;
    tree.insert(20);
    tree.insert(40);
    tree.insert(30);
    tree.insert(5);
    tree.insert(10);
    tree.insert(35);
    tree.search(55);
    tree.deleteNode(20);
    tree.printTree();

    return 0;
}
