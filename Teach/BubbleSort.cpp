#include <iostream>
using namespace std;

void swap(int arr[], int i, int j) {
    int temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}

void sort(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        for (int j = 0; j < length - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr, j, j + 1);
            }
        }
    }
}

void printArray(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        cout << arr[i] << " ";
    }
    cout << endl;
}

int main() {
    int arr[] = {10, 50, 5, 6, 75, 98, 3, 2, 64};
    
    int length = sizeof(arr) / sizeof(arr[0]); 

    cout << "Before sorting: ";
    printArray(arr, length);

    sort(arr, length);

    cout << "After sorting: ";
    printArray(arr, length);

    return 0;
}
