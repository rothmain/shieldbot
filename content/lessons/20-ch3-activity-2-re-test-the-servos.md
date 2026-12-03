## **Activity 2: Re-Test the Servos** 

In this activity, you will test to make sure that the electrical connections between your board and the servos are correct. The picture below shows your BOE Shield-Bot’s front, back, left, and right.  We need to make sure that the right-side servo turns when it receives pulses from pin 12 and that the left-side servo turns when it receives pulses from pin 13. 

![](images/sb-p085-3.png)

### **Testing the Left and Right Wheels** 

#### **Test the Right Wheel First** 

The next example sketch will test the servo connected to the right wheel, shown below.  The sketch will make this wheel turn clockwise for three seconds, then stop for one second, then turn counterclockwise for three seconds. 

![](images/sb-p086-1.png)

_Clockwise 3 seconds_ 

_Counterclockwise 3 seconds_ 

#### **Example Sketch: RightServoTest** 

- Set the BOE Shield-Bot on its nose so that the drive wheels are suspended above the ground. 

- Connect the programming cable and battery pack to the Arduino. 

- Create and save the RightServoTest sketch, and run it on your Arduino. 

- Set the 3-position switch to position-2 and press/release the RESET button. 

- Verify that the right wheel turns clockwise for three seconds, stops for one second, then turns counterclockwise for three seconds. 

- If the right wheel/servo does not behave as predicted, see Servo Troubleshooting, page 88. 

- If the right wheel/servo does behave properly, then keep going. 

```cpp
/*
 * Robotics with the BOE Shield - RightServoTest
 * Right servo turns clockwise three seconds, stops 1 second, then
 * counterclockwise three seconds.
 */ 

#include <Servo.h>                           // Include servo library
 
Servo servoRight;                            // Declare right servo
 
void setup()                                 // Built in initialization block
{ 
  servoRight.attach(12);                     // Attach right signal to P12

  servoRight.writeMicroseconds(1300);        // Right wheel clockwise
  delay(3000);                               // ...for 3 seconds
  
  servoRight.writeMicroseconds(1500);        // Stay still
  delay(1000);                               // ...for 3 seconds

  servoRight.writeMicroseconds(1700);        // Right wheel counterclockwise
  delay(3000);                               // ...for 3 seconds
  
  servoRight.writeMicroseconds(1500);        // Right wheel counterclockwise

}  
 
void loop()                                  // Main loop auto-repeats
{                                            // Empty, nothing needs repeating
}
```

- `servoRight.writeMicroseconds(1500);   // Right wheel counterclockwise` 

```cpp
void loop()  // Main loop auto-repeats
{            // Empty, nothing needs repeating
}
```

#### **Your Turn – Testing the Left Wheel** 

![](images/sb-p087-1.png)

Now, it’s time to run the same test on the left wheel as shown below.  This involves modifying the RightServoTest sketch. 

_Clockwise 3 seconds_ 

_Counterclockwise 3 seconds_ 

- Save RightServoTest as LeftServoTest. 

- Change **`Servo servoRight`** to **`Servo servoLeft`** . 

- Change **`servoRight.Attach(12)`** to **`servoLeft.Attach(13)`** . 

- Replace the rest of the **`servoRight`** references with **`servoLeft`** . 

- Save the modified sketch, and run it on your Arduino. 

- Verify that it makes the left servo turn clockwise for 3 seconds, stop for 1 second, then turn counterclockwise for 3 seconds. 

- If the left wheel does not behave as predicted, see Servo Troubleshooting below. 

- If the left wheel/servo does behave properly, then your BOE Shield-Bot is functioning properly. You are ready to move on to Activity 3: Start-Reset Indicator on page 89. 

#### **Servo Troubleshooting** 

##### **The servo doesn’t turn at all.** 

- Make sure the battery pack has fresh batteries, all oriented properly in the case. 

- Make sure the BOE Shield’s power switch is set to position-2.  Then re-run the program by pressing and releasing the board’s RESET button. 

- Double-check your servo connections. You may have inserted the plug over the pins backward, or offset it so it is only catching on one or two pins. 

- Double-check your sketch against RightServoTest for the right servo, and doublecheck the modifications for the left servo. 

##### **The left servo turns when the right one is supposed to.** 

- Disconnect power—both battery pack and programming cable. 

- Unplug both servos. 

- Connect the servo that was connected to pin 12 to pin 13. 

- Connect the other servo (that was connected to pin 13) to pin 12. 

- Reconnect power, re-run the RightServoTest sketch to test the right servo, and then modify it to test the left servo. 

##### **The wheel does not fully stop; it still turns slowly.** 

- Try adjusting in hardware: Go back and re-do Chapter 2, Activity 5: Centering the Servos on page 63. If the servos are not mounted to give easy access to the potentiometer ports, use a long-shaft screwdriver or consider re-orienting them for re-assembly. 

![](images/sb-p088-1.png)

- Try adjusting in software: If the wheel turns slowly counterclockwise, use a value that’s a little smaller than 1500.  If it’s turning clockwise, use a value that’s a little larger than 1500.  This new value will be used in place of 1500 for all **`writeMicroseconds`** calls for that wheel as you do the experiments in this book. 

##### **The wheel never stops, it just keeps turning rapidly.** 

- Try adjusting in hardware: Go back and re-do Chapter 2, Activity 5: Centering the Servos on page 63. If the servos are not mounted to give easy access to the potentiometer ports, use a long-shaft screwdriver or consider re-orienting them for re-assembly. 

- If  the servo speed and direction never varies while trying to center it, it may be damaged. Contact support@parallax.com for help.
