#include <iostream>
using namespace std;

int sum(int n){
    int sum = 0;
    while(n>0){
        sum+=n%10;
        n/=10;
    }
    if(sum>9) sum = sum(sum);
    return sum;
}

int main(){
    cout << "Enter a number:";
    int n;
    cin >> n;
    cout << sum(n);
    return 0;
}