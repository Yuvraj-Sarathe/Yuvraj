#include <iostream>
using namespace std;

int rev(int n){
    
    int rev = 0;
    int num;
    if(n<0){
        num = -n;
    }else{
        num = n;
    }

    while(num>0){
        int digit = num%10;
        rev=rev*10+digit;
        num/=10;
    }

    if(n<0) rev = -rev;
    return rev;
}

int main() {
    cout << "Enter num:";
    int n;
    cin >> n;
    cout << "Reverse of " << n << " is " << rev(n);
    return 0;
}