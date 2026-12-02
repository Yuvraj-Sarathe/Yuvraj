#include <iostream>
using namespace std;

bool Armstrong(int n){
    if (n < 0) return false;
    if (n == 0) return true;

    int sum = 0;
    int temp = n;
    int count = 0;

    while(temp>0){
        temp/=10;
        count++;
    }

    temp = n;
    while(temp>0){
        int digit = temp%10;
        sum += temp;
        int power = 1;
        for(int i=0; i<count; i++){
            power *= digit;
        }
        sum += power;
        if(sum>n) return false;
        temp /= 10;
    }

    return sum == n;
}