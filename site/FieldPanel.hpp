// SPDX-License-Identifier: MIT
#pragma once
#include <array>
#include <algorithm>
#include <cmath>
namespace field {
// Call at 1 kHz with normalized ADC values and an already debounced switch.
// Edit mappings offline. Do not assign multiple actions to the button.
struct Config {
  std::array<unsigned,4> order{0,1,2,3};
  std::array<float,4> curve{1,1,1,1};
  std::array<bool,4> inverted{};
  float smoothing_ms=8;
};
struct Frame { std::array<float,4> knob{}; bool held=false, pressed=false, released=false; };
class Panel {
  Config cfg{};
  Frame f{};
  bool first=true;
public:
  bool configure(const Config& next) {
    unsigned used=0;
    for(unsigned i=0;i<4;i++){
      unsigned pin=next.order[i];
      if(pin>=4 || (used&(1u<<pin)) || !(next.curve[i]>=0.25f && next.curve[i]<=4))return false;
      used|=1u<<pin;
    }
    if(!(next.smoothing_ms>=0 && next.smoothing_ms<=500))return false;
    cfg=next; first=true; return true;
  }
  Frame tick(const std::array<float,4>& adc,bool down) {
    float a=first || cfg.smoothing_ms==0 ? 1.f : 1.f-std::exp(-1.f/cfg.smoothing_ms);
    for(unsigned i=0;i<4;i++){
      float x=adc[cfg.order[i]];
      if(!std::isfinite(x))continue;
      x=std::clamp(x,0.f,1.f);
      f.knob[i]+=a*(std::pow(cfg.inverted[i]?1.f-x:x,cfg.curve[i])-f.knob[i]);
    }
    f.pressed=down&&!f.held; f.released=!down&&f.held; f.held=down; first=false;
    return f;
  }
};
}

