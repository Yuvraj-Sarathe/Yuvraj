import math

def is_prime(n: int) -> bool:
    if n <= 1:
        return False
    if n <= 3:
        return True
    if n % 2 == 0:
        return False

    limit = math.isqrt(n) + 1
    for i in range(3, limit, 2):
        if n % i == 0:
            return False

    return True

count = int(input("Enter how many first prime you want?:"))

if count >= 1:
    print(2)

found = 1
n = 3

while found < count:
    if is_prime(n):
        print(n)
        found += 1
    n += 2