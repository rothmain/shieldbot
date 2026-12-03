## **Chapter 3 Summary** 

This chapter covered BOE Shield-Bot assembly and testing.  Assembly involved both mechanical construction and circuit-building, and testing used some new programming concepts.  Here are the highlights: 

#### **Hardware Setup** 

- Mounting the servos and battery pack on the robot chassis 

- Attaching the wheels to the servo motors, and the tail wheel to the chassis 

- Mounting the BOE Shield with the Arduino onto the chassis 

#### **Electronics** 

- What a piezoelectric speaker is, and how to add one to the BOE Shield-Bot’s breadboard circuits 

- What frequency is, the units for measuring it, and what frequency range is audible to human hearing 

- What a low-battery brownout condition is, and how certain servo maneuvers can cause it 

#### **Programming** 

- How to use the Arduino’s **`tone`** function to play beeps on a piezospeaker 

- What a serial buffer is, and how to use it with the Arduino’s **`Serial.available`** function 

- How to use the transmit pane of the Serial Monitor, and the **`Serial.read`** function, to send data to the Arduino 

- How to use a **`for`** loop with an incrementing variable to change a servo’s RPM 

- How to add **`tone`** function calls to a sketch to audibly indicate the completion of a programming task 

#### **Engineering Skills** 

- Implementing a brownout indicator strategy to help determine if unexpected robot behavior is due to a low-battery condition, and not a programming error 

- What a transfer curve graph is, and how it can be useful to understand the servo control signal vs. servo RPM relationship 

## **Chapter 3 Challenges** 

#### **Questions** 

1. What are some of the symptoms of brownout on the BOE Shield-Bot? 

2. What is a reset? 

3. How can a piezospeaker be used to announce that brownout just occurred? 

4. What function makes the speaker play tones? 

5. What’s a hertz?  What’s its abbreviation? 

#### **Exercises** 

1. Write a statement that makes a tone, one that sounds different from the startalert tone,  to signify the end of a sketch. 

2. Write a statement that plays a speaker tone to signify an intermediate step in the sketch.  This tone should be different from a start-alert or end tone. 

#### **Projects** 

1. Modify the TestServoSpeed sketch so that it makes a tone signifying each test is complete. 

2. Modify the TestServoSpeed sketch so that it runs both wheels instead of just one with each test.  Make the right wheel turn the opposite direction from the left wheel.
