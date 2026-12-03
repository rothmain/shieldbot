## **Chapter 6 Summary** 

This chapter focused on using a pair of light sensors to detect bright light and shade for robot navigation.  Lots of interesting electronics concepts and programming techniques come into play. 

#### **Electronics** 

- What a phototransistor is, and how to identify its base, emitter and collector 

- What wavelengths are in the ultraviolet, visible, and infrared spectrums 

- What is meant by ambient light 

- What the difference is between a binary sensor and an analog sensor 

- What Ohm’s Law is, and how to use it to select a resistor to adjust the phototransistor circuit’s voltage response 

- Using a phototransistor as a simple binary sensor in a voltage output circuit 

- What a capacitor is, and how small capacitors for breadboard circuits are labeled in units of picofarads 

- Using a phototransistor as an analog sensor in a resistor-capacitor chargetransfer circuit, also called a QT circuit 

- What it means when components are connected in series vs. connected in parallel 

- What voltage decay is, and how it’s used in a resistor-capacitor circuit 

#### **Programming** 

- How to use the Arduino’s **`analogRead`** function to take a voltage measurement from an analog sensor’s output 

- How a sketch can measure voltage decay time from a resistor-capacitor circuit to take a measurement from an analog sensor 

- How to use the Arduino’s **`constrain`** function to set upper and lower limits for a variable value 

#### **Robotics Skills** 

- Using a pair of phototransistors for autonomous sensor navigation in response to light level 

#### **Engineering Skills** 

- Subsystem testing of circuits and code routines 

- The concept of resolution, in the context of the Arduino reporting a 10-bit value from an analog input 

- Using an equation to get a zero-justified normalized differential measurement 

## **Chapter 6 Challenges** 

![](images/sb-p210-1.png)

#### **Questions** 

1. What does a transistor regulate? 

2. Which phototransistor terminals have leads? 

3. How can you use the flat spot on the phototransistor’s plastic case to identify its terminals? 

4. Which color would the phototransistor be more sensitive to: red or green? 

5. How does VA3 in the circuit above respond if the light gets brighter? 

6. What does the phototransistor in the circuit above do that causes VA3 to increase or decrease? 

7. How can the circuit above be modified to make it more sensitive to light? 

8. What happens when the voltage applied to an I/O pin that has been set to input is above or below the threshold voltage? 

9. If the amount of charge a capacitor stores decreases, what happens to the voltage at its terminals? 

#### **Exercises** 

1. Solve for VA3 if I = 1 mA in the circuit above. 

2. Calculate the current through the resistor if VA3 in the circuit above is 4.5 V. 

3. Calculate the value of a capacitor that has been stamped 105. 

4. Write an **`rcTime`** statement that measures decay time with pin 7 and stores the result in a variable named **`tDecay`** . 

5. Calculate what the **`ndShade`** measurement would be if the Arduino measures decay values of 1001 on both sides. 

6. Write a **`for`** loop that displays fifty equal sign characters in the Serial Monitor. 

#### **Projects** 

1. In Activity 1 the circuit, along with the HaltUnderBrightLight sketch, made the BOE Shield-Bot stop under a light at the end of the course.  What if you will only have a limited time at a course before a competition, and you don’t know the lighting conditions in advance?  You might need to calibrate your BOE Shield-Bot on site.  A sketch that makes the piezospeaker beep repeatedly when the BOE Shield-Bot detects bright light and stay quiet when it detects ambient light could be useful for this task.  Write and test a sketch to do this with the circuit in Activity 1. 

2. Develop an application that makes the BOE Shield-Bot roam and search for darkness instead of light.  This application should utilize the charge transfer circuits from Building the Photosensitive Eyes on page 189. 

3. Develop an application that makes the BOE Shield-Bot roam toward a bright incandescent desk lamp in a room where the only other light sources are fluorescent ceiling lights.  The BOE Shield-Bot should be able to roam toward the desk lamp and play a tone when it’s under it. This application should use the charge transfer circuits from Building the Photosensitive Eyes on page 189.
