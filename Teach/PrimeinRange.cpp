#include <iostream>
using namespace std;

bool isPrime(int n){
    if(n<=1) return false;
    if(n<=3) return true;
    if(n%2==0) return false;

    for(int i = 3; i*i<=n; i=i+2){
        if(n%i==0) return false;
    }
    return true;
}

int main(){
    cout << "Enter starting range(inclusive):";
    int start;
    cin >> start;

    cout << "Enter ending range(inclusive):";
    int end;
    cin >> end;

    for(int i = start; i<=end; i++){
        if(isPrime(i)) cout << i << endl;
    }
}