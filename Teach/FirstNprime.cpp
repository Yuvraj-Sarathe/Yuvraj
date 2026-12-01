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
    cout << "How many first prime numbers do you want? :";
    int count;
    cin >> count;

    if(count>=1) cout << 2 << endl;
    int found = 1;
    int n = 3;

    while (found < count) {
        if (isPrime(n)) {
            cout << n << endl;
            found++;
        }
        n += 2;
    }
}